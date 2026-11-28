
const mongoose = require("mongoose");

const Withdrawal = require("../models/Withdrawal");
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");
const ActivityLog = require("../models/ActivityLog");

// Submit a new withdrawal request
const createWithdrawalRequest = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const userId = req.user.id;
    const { assetType, amount } = req.body;

    // Validate asset type
    if (!["VEs", "SVEs"].includes(assetType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset type. Only VEs and SVEs can be withdrawn."
      });
    }

    // Validate amount
    const withdrawalAmount = Number(amount);

    if (
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !Number.isFinite(withdrawalAmount) ||
      withdrawalAmount < 0.01
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid withdrawal amount."
      });
    }

    let createdWithdrawal;

    await session.withTransaction(async () => {
      const balancePath = `balances.${assetType}`;
      const reservedPath = `reservedBalances.${assetType}`;

      // Atomically check and reserve the available balance
      const wallet = await Wallet.findOneAndUpdate(
        {
          user: userId,
          [balancePath]: { $gte: withdrawalAmount }
        },
        {
          $inc: {
            [balancePath]: -withdrawalAmount,
            [reservedPath]: withdrawalAmount
          }
        },
        {
          returnDocument: "after",
          session
        }
      );

      if (!wallet) {
        const existingWallet = await Wallet.findOne({
          user: userId
        }).session(session);

        if (!existingWallet) {
          throw Object.assign(
            new Error("Wallet not found."),
            { statusCode: 404 }
          );
        }

        throw Object.assign(
          new Error("Insufficient available wallet balance."),
          { statusCode: 400 }
        );
      }

      // Create pending withdrawal
      const [withdrawal] = await Withdrawal.create(
        [{
          user: userId,
          assetType,
          amount: withdrawalAmount,
          status: "pending",
          statusHistory: [{
            status: "pending",
            reason: "Withdrawal request submitted."
          }]
        }],
        { session }
      );

      // Record wallet reservation
      const [transaction] = await WalletTransaction.create(
        [{
          wallet: wallet._id,
          user: userId,
          assetType,
          transactionType: "reservation",
          amount: withdrawalAmount,
          description: "Withdrawal amount reserved.",
          referenceId: withdrawal._id.toString(),
          status: "pending"
        }],
        { session }
      );

      // Link transaction to withdrawal
      await Withdrawal.updateOne(
        { _id: withdrawal._id },
        { $set: { walletTransaction: transaction._id } },
        { session }
      );

      // Record real activity
      await ActivityLog.create(
        [{
          user: userId,
          activityType: "withdrawal_request",
          description: `Withdrawal request submitted for ${withdrawalAmount} ${assetType}.`,
          assetType,
          amount: withdrawalAmount,
          referenceId: withdrawal._id.toString(),
          status: "pending"
        }],
        { session }
      );

      createdWithdrawal = withdrawal;
    });

    return res.status(201).json({
      success: true,
      message: "Withdrawal request submitted successfully.",
      withdrawal: createdWithdrawal
    });

  } catch (error) {
    console.error("Create withdrawal error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to submit withdrawal request."
    });

  } finally {
    await session.endSession();
  }
};


// Get user's withdrawal summary
const getMyWithdrawalSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const [
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      failedRequests,
      completedRequests
    ] = await Promise.all([
      Withdrawal.countDocuments({ user: userId }),
      Withdrawal.countDocuments({ user: userId, status: "pending" }),
      Withdrawal.countDocuments({ user: userId, status: "approved" }),
      Withdrawal.countDocuments({ user: userId, status: "rejected" }),
      Withdrawal.countDocuments({ user: userId, status: "failed" }),
      Withdrawal.find({ user: userId, status: "completed" })
        .select("amount assetType")
    ]);

    const totalWithdrawnByAsset = {
      VEs: 0,
      SVEs: 0
    };

    for (const withdrawal of completedRequests) {
      totalWithdrawnByAsset[withdrawal.assetType] += withdrawal.amount;
    }

    return res.status(200).json({
      success: true,
      withdrawalSummary: {
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        failedRequests,
        completedRequests: completedRequests.length,
        totalWithdrawnByAsset
      }
    });

  } catch (error) {
    console.error("Withdrawal summary error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch withdrawal summary."
    });
  }
};

module.exports = {
  createWithdrawalRequest,
  getMyWithdrawalSummary
};
