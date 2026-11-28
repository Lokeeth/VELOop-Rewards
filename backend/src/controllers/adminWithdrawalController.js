const mongoose = require("mongoose");

const Withdrawal = require("../models/Withdrawal");
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");
const ActivityLog = require("../models/ActivityLog");
const AdminAuditLog = require("../models/AdminAuditLog");

// Get and filter withdrawal requests
const getAllWithdrawals = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const allowedStatuses = [
      "pending",
      "approved",
      "rejected",
      "failed",
      "completed"
    ];

    const filter = {};

    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid withdrawal status."
        });
      }

      filter.status = status;
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));

    const [withdrawals, total] = await Promise.all([
      Withdrawal.find(filter)
        .populate("user", "fullName email userId")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .lean(),

      Withdrawal.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      withdrawals,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    console.error("Get withdrawals error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch withdrawal requests."
    });
  }
};

// Approve a pending withdrawal
const approveWithdrawal = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { withdrawalId } = req.params;
    const { reason = "Approved by admin." } = req.body || {};

    if (!mongoose.isValidObjectId(withdrawalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid withdrawal ID."
      });
    }

    if (
      typeof reason !== "string" ||
      !reason.trim() ||
      reason.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Approval reason must be between 1 and 500 characters."
      });
    }

    let result;

    await session.withTransaction(async () => {
      const withdrawal = await Withdrawal.findOne({
        _id: withdrawalId,
        status: "pending"
      }).session(session);

      if (!withdrawal) {
        throw Object.assign(
          new Error("Pending withdrawal request not found."),
          { statusCode: 404 }
        );
      }

      withdrawal.status = "approved";

      withdrawal.statusHistory.push({
        status: "approved",
        reason: reason.trim(),
        changedAt: new Date()
      });

      await withdrawal.save({ session });

      // Update the original withdrawal activity.
      await ActivityLog.updateOne(
        {
          user: withdrawal.user,
          referenceId: withdrawal._id.toString(),
          activityType: "withdrawal_request"
        },
        {
          $set: {
            status: "approved",
            description: `Withdrawal request approved for ${withdrawal.amount} ${withdrawal.assetType}.`
          }
        },
        { session }
      );

      await AdminAuditLog.create([{
        admin: req.admin.id,
        action: "WITHDRAWAL_APPROVED",
        affectedRecord: withdrawal._id.toString(),
        affectedModel: "Withdrawal",
        reason: reason.trim(),
        changeSummary: `Approved ${withdrawal.amount} ${withdrawal.assetType} withdrawal.`,
        ipAddress: req.ip
      }], { session });

      result = withdrawal;
    });

    return res.status(200).json({
      success: true,
      message: "Withdrawal approved successfully.",
      withdrawal: result
    });
  } catch (error) {
    console.error("Approve withdrawal error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to approve withdrawal."
    });
  } finally {
    await session.endSession();
  }
};

// Reject a pending or approved withdrawal and release reserved funds
const rejectWithdrawal = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { withdrawalId } = req.params;
    const { reason } = req.body || {};

    if (!mongoose.isValidObjectId(withdrawalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid withdrawal ID."
      });
    }

    if (
      typeof reason !== "string" ||
      !reason.trim() ||
      reason.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required (maximum 500 characters)."
      });
    }

    let result;

    await session.withTransaction(async () => {
      const withdrawal = await Withdrawal.findOne({
        _id: withdrawalId,
        status: { $in: ["pending", "approved"] }
      }).session(session);

      if (!withdrawal) {
        throw Object.assign(
          new Error("Pending or approved withdrawal request not found."),
          { statusCode: 404 }
        );
      }

      const assetType = withdrawal.assetType;
      const amount = withdrawal.amount;

      // Return reserved funds to the user's available balance.
      const wallet = await Wallet.findOneAndUpdate(
        {
          user: withdrawal.user,
          [`reservedBalances.${assetType}`]: { $gte: amount }
        },
        {
          $inc: {
            [`reservedBalances.${assetType}`]: -amount,
            [`balances.${assetType}`]: amount
          }
        },
        {
          returnDocument: "after",
          session
        }
      );

      if (!wallet) {
        throw new Error("Unable to release reserved wallet balance.");
      }

      // Reverse the original reservation transaction.
      if (withdrawal.walletTransaction) {
        const originalTransaction = await WalletTransaction.updateOne(
          {
            _id: withdrawal.walletTransaction,
            status: "pending"
          },
          {
            $set: { status: "reversed" }
          },
          { session }
        );

        if (originalTransaction.modifiedCount !== 1) {
          throw new Error(
            "Original reservation transaction could not be reversed."
          );
        }
      }

      // Record the released amount.
      await WalletTransaction.create([{
        wallet: wallet._id,
        user: withdrawal.user,
        assetType,
        transactionType: "release",
        amount,
        description: "Reserved withdrawal amount released after rejection.",
        referenceId: withdrawal._id.toString(),
        status: "completed"
      }], { session });

      withdrawal.status = "rejected";
      withdrawal.rejectionReason = reason.trim();
      withdrawal.processedAt = new Date();

      withdrawal.statusHistory.push({
        status: "rejected",
        reason: reason.trim(),
        changedAt: new Date()
      });

      await withdrawal.save({ session });

      // Update the original withdrawal activity.
      await ActivityLog.updateOne(
        {
          user: withdrawal.user,
          referenceId: withdrawal._id.toString(),
          activityType: "withdrawal_request"
        },
        {
          $set: {
            status: "rejected",
            description: `Withdrawal request rejected for ${amount} ${assetType}.`
          }
        },
        { session }
      );

      await AdminAuditLog.create([{
        admin: req.admin.id,
        action: "WITHDRAWAL_REJECTED",
        affectedRecord: withdrawal._id.toString(),
        affectedModel: "Withdrawal",
        reason: reason.trim(),
        changeSummary: `Rejected withdrawal and released ${amount} ${assetType}.`,
        ipAddress: req.ip
      }], { session });

      result = withdrawal;
    });

    return res.status(200).json({
      success: true,
      message: "Withdrawal rejected and reserved balance released.",
      withdrawal: result
    });
  } catch (error) {
    console.error("Reject withdrawal error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to reject withdrawal."
    });
  } finally {
    await session.endSession();
  }
};

// Mark an approved withdrawal as completed after payout
const completeWithdrawal = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { withdrawalId } = req.params;
    const {
      reason = "Withdrawal completed after payout confirmation."
    } = req.body || {};

    if (!mongoose.isValidObjectId(withdrawalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid withdrawal ID."
      });
    }

    if (
      typeof reason !== "string" ||
      !reason.trim() ||
      reason.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Completion reason must be between 1 and 500 characters."
      });
    }

    let result;

    await session.withTransaction(async () => {
      const withdrawal = await Withdrawal.findOne({
        _id: withdrawalId,
        status: "approved"
      }).session(session);

      if (!withdrawal) {
        throw Object.assign(
          new Error("Approved withdrawal request not found."),
          { statusCode: 404 }
        );
      }

      const assetType = withdrawal.assetType;
      const amount = withdrawal.amount;

      // Remove reserved funds when payout is confirmed.
      const wallet = await Wallet.findOneAndUpdate(
        {
          user: withdrawal.user,
          [`reservedBalances.${assetType}`]: { $gte: amount }
        },
        {
          $inc: {
            [`reservedBalances.${assetType}`]: -amount
          }
        },
        {
          returnDocument: "after",
          session
        }
      );

      if (!wallet) {
        throw new Error("Unable to finalize reserved wallet balance.");
      }

      // Complete the original reservation transaction.
      if (withdrawal.walletTransaction) {
        const originalTransaction = await WalletTransaction.updateOne(
          {
            _id: withdrawal.walletTransaction,
            status: "pending"
          },
          {
            $set: { status: "completed" }
          },
          { session }
        );

        if (originalTransaction.modifiedCount !== 1) {
          throw new Error(
            "Original reservation transaction could not be completed."
          );
        }
      }

      withdrawal.status = "completed";
      withdrawal.processedAt = new Date();

      withdrawal.statusHistory.push({
        status: "completed",
        reason: reason.trim(),
        changedAt: new Date()
      });

      await withdrawal.save({ session });

      // Update the original request activity to completed.
      await ActivityLog.updateOne(
        {
          user: withdrawal.user,
          referenceId: withdrawal._id.toString(),
          activityType: "withdrawal_request"
        },
        {
          $set: {
            status: "completed",
            description: `Withdrawal request completed for ${amount} ${assetType}.`
          }
        },
        { session }
      );

      // Create a separate payout completion activity.
      await ActivityLog.create([{
        user: withdrawal.user,
        activityType: "withdrawal_completed",
        description: `Withdrawal completed for ${amount} ${assetType}.`,
        assetType,
        amount,
        referenceId: withdrawal._id.toString(),
        status: "completed"
      }], { session });

      await AdminAuditLog.create([{
        admin: req.admin.id,
        action: "WITHDRAWAL_COMPLETED",
        affectedRecord: withdrawal._id.toString(),
        affectedModel: "Withdrawal",
        reason: reason.trim(),
        changeSummary: `Completed withdrawal of ${amount} ${assetType}.`,
        ipAddress: req.ip
      }], { session });

      result = withdrawal;
    });

    return res.status(200).json({
      success: true,
      message: "Withdrawal marked as completed.",
      withdrawal: result
    });
  } catch (error) {
    console.error("Complete withdrawal error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to complete withdrawal."
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getAllWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  completeWithdrawal
};