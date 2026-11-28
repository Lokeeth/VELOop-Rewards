
const User = require("../models/User");
const Referral = require("../models/Referral");
const Withdrawal = require("../models/Withdrawal");

const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      suspendedUsers,
      totalReferrals,
      pendingReferrals,
      successfulReferrals,
      rejectedReferrals,
      pendingWithdrawals,
      approvedWithdrawals,
      completedWithdrawals,
      rejectedWithdrawals
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ accountStatus: "active" }),
      User.countDocuments({ accountStatus: "inactive" }),
      User.countDocuments({ accountStatus: "suspended" }),

      Referral.countDocuments(),
      Referral.countDocuments({ status: "pending" }),
      Referral.countDocuments({ status: "successful" }),
      Referral.countDocuments({ status: "rejected" }),

      Withdrawal.countDocuments({ status: "pending" }),
      Withdrawal.countDocuments({ status: "approved" }),
      Withdrawal.countDocuments({ status: "completed" }),
      Withdrawal.countDocuments({ status: "rejected" })
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers,
          suspended: suspendedUsers
        },
        referrals: {
          total: totalReferrals,
          pending: pendingReferrals,
          successful: successfulReferrals,
          rejected: rejectedReferrals
        },
        withdrawals: {
          pending: pendingWithdrawals,
          approved: approvedWithdrawals,
          completed: completedWithdrawals,
          rejected: rejectedWithdrawals
        }
      }
    });
  } catch (error) {
    console.error("Admin dashboard stats error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin dashboard statistics."
    });
  }
};

module.exports = { getAdminDashboardStats };
