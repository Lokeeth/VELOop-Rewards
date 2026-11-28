
const ActivityLog = require("../models/ActivityLog");

const getMyRecentActivities = async (req, res) => {
  try {
    const userId = req.user.id;

    const activities = await ActivityLog.find({
      user: userId,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const formattedActivities = activities.map((activity) => {
      let reward = null;

      if (
        activity.amount !== null &&
        activity.amount !== undefined &&
        activity.assetType
      ) {
        const sign =
          activity.activityType === "withdrawal_completed"
            ? "-"
            : "+";

        reward = `${sign}${activity.amount.toLocaleString()} ${activity.assetType}`;
      }

      return {
        id: activity._id,
        title: activity.activityType
          .split("_")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" "),
        description: activity.description,
        date: activity.createdAt,
        reward,
        type: activity.activityType,
        status: activity.status,
      };
    });

    return res.status(200).json({
      success: true,
      activities: formattedActivities,
    });
  } catch (error) {
    console.error("Get recent activities error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recent activities",
    });
  }
};

module.exports = { getMyRecentActivities };
