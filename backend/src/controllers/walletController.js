
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");

// Get logged-in user's wallet and transaction history
const getMyWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ user: req.user.id });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Wallet not found",
      });
    }

    const transactions = await WalletTransaction.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.status(200).json({
      success: true,
      wallet,
      transactions,
    });
  } catch (error) {
    console.error("Get wallet error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet",
    });
  }
};

module.exports = {
  getMyWallet,
};
