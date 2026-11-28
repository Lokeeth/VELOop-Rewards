
const Referral = require("../models/Referral");
const WalletTransaction = require("../models/WalletTransaction");

const getMyReferralStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalReferrals = await Referral.countDocuments({
      referrer: userId
    });

    const successfulReferrals = await Referral.countDocuments({
      referrer: userId,
      status: "successful"
    });

    const pendingReferrals = await Referral.countDocuments({
      referrer: userId,
      status: "pending"
    });

    const referralRecords = await Referral.find({
      referrer: userId,
      status: "successful",
      rewardTransaction: { $ne: null }
    }).select("rewardTransaction");

    const transactionIds = referralRecords.map(
      (record) => record.rewardTransaction
    );

    const rewardTransactions = await WalletTransaction.find({
      _id: { $in: transactionIds },
      status: "completed",
      transactionType: "credit"
    }).select("amount assetType");

    const totalReferralRewardsByAsset = {
      VEs: 0,
      SVEs: 0,
      Gems: 0,
      Tokens: 0
    };

    for (const transaction of rewardTransactions) {
      if (
        Object.prototype.hasOwnProperty.call(
          totalReferralRewardsByAsset,
          transaction.assetType
        )
      ) {
        totalReferralRewardsByAsset[transaction.assetType] +=
          transaction.amount;
      }
    }

    return res.status(200).json({
      success: true,
      referralStats: {
        totalReferrals,
        successfulReferrals,
        pendingReferrals,
        totalReferralRewardsByAsset
      }
    });
  } catch (error) {
    console.error("Referral stats error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch referral statistics."
    });
  }
};

module.exports = { getMyReferralStats };
