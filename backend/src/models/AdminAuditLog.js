const mongoose = require("mongoose");

const adminAuditLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdminUser",
      required: true,
    },

    action: {
      type: String,
      required: true,
      trim: true,
    },

    affectedRecord: {
      type: String,
      default: null,
    },

    affectedModel: {
      type: String,
      default: null,
    },

    reason: {
      type: String,
      trim: true,
      default: "",
    },

    changeSummary: {
      type: String,
      trim: true,
      default: "",
    },

    ipAddress: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

adminAuditLogSchema.index({ admin: 1, createdAt: -1 });

const AdminAuditLog = mongoose.model(
  "AdminAuditLog",
  adminAuditLogSchema
);

module.exports = AdminAuditLog;