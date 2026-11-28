
const mongoose = require("mongoose");

const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");
const AdminAuditLog = require("../models/AdminAuditLog");

const adjustUserWallet = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { userId, assetType, action, amount, reason } = req.body;

        // Validate input
        if (!userId || !assetType || !action || amount === undefined || !reason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "User ID, asset type, action, amount and reason are required."
            });
        }

        const assetMap = {
            VEs: "VEs",
            SVEs: "SVEs",
            Gems: "gems",
            Tokens: "tokens"
        };

        const balanceField = assetMap[assetType];

        if (!balanceField) {
            return res.status(400).json({
                success: false,
                message: "Invalid asset type."
            });
        }

        if (!["credit", "debit"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be credit or debit."
            });
        }

        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be a positive number."
            });
        }

        if (numericAmount > 1000000000) {
            return res.status(400).json({
                success: false,
                message: "Amount exceeds the permitted limit."
            });
        }

        let result;

        await session.withTransaction(async () => {
            const wallet = await Wallet.findOne({ user: userId }).session(session);

            if (!wallet) {
                const error = new Error("Wallet not found for this user.");
                error.statusCode = 404;
                throw error;
            }

            const currentBalance = wallet.balances[balanceField] || 0;

            if (action === "debit" && currentBalance < numericAmount) {
                const error = new Error("Insufficient available wallet balance.");
                error.statusCode = 400;
                throw error;
            }

            const newBalance = action === "credit"
                ? currentBalance + numericAmount
                : currentBalance - numericAmount;

            wallet.balances[balanceField] = newBalance;
            await wallet.save({ session });

            const [transaction] = await WalletTransaction.create([{
                wallet: wallet._id,
                user: wallet.user,
                assetType,
                transactionType: action,
                amount: numericAmount,
                description: `Admin ${action}: ${reason.trim()}`,
                status: "completed"
            }], { session });

            await AdminAuditLog.create([{
                admin: req.admin.id,
                action: action === "credit"
                    ? "WALLET_CREDIT"
                    : "WALLET_DEBIT",
                affectedRecord: wallet._id.toString(),
                affectedModel: "Wallet",
                reason: reason.trim(),
                changeSummary: `${assetType} ${action} of ${numericAmount}. Previous balance: ${currentBalance}. New balance: ${newBalance}.`,
                ipAddress: req.ip
            }], { session });

            result = {
                transactionId: transaction._id,
                assetType,
                action,
                amount: numericAmount,
                previousBalance: currentBalance,
                newBalance
            };
        });

        return res.status(200).json({
            success: true,
            message: "Wallet adjusted successfully.",
            adjustment: result
        });

    } catch (error) {
        console.error("Admin wallet adjustment error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to adjust wallet."
        });

    } finally {
        await session.endSession();
    }
};

module.exports = { adjustUserWallet };
