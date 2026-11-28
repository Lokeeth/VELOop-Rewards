
const AdminAuditLog = require("../models/AdminAuditLog");
const ActivityLog = require("../models/ActivityLog");

// Helper: escape search text before using it in a regular expression
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get Admin Audit Logs
const getAdminAuditLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      action,
      affectedModel,
      search,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {};

    if (action) filter.action = action;
    if (affectedModel) filter.affectedModel = affectedModel;

    if (search?.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { action: searchRegex },
        { affectedModel: searchRegex },
        { affectedRecord: searchRegex },
        { reason: searchRegex },
        { changeSummary: searchRegex },
      ];
    }

    const [logs, total] = await Promise.all([
      AdminAuditLog.find(filter)
        .populate("admin", "fullName email role")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),

      AdminAuditLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      logs,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    console.error("Get admin audit logs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin audit logs.",
    });
  }
};

// Get User Activity Logs
const getUserActivityLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      activityType,
      status,
      assetType,
      search,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {};

    if (activityType) filter.activityType = activityType;
    if (status) filter.status = status;
    if (assetType) filter.assetType = assetType;

    if (search?.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { description: searchRegex },
        { activityType: searchRegex },
        { assetType: searchRegex },
      ];
    }

    const [activities, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate("user", "userId fullName email")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),

      ActivityLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      activities,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    console.error("Get user activity logs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user activity logs.",
    });
  }
};

module.exports = {
  getAdminAuditLogs,
  getUserActivityLogs,
};
