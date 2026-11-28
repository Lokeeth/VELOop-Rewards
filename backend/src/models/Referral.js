const mongoose = require("mongoose");

const referralSchema = new mongoose.Schema(
  {
    referrer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    referredUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    referralCodeUsed: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "successful", "rejected"],
      default: "pending",
    },

    qualifiedAt: {
      type: Date,
      default: null,
    },

    rewardTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WalletTransaction",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

referralSchema.index({ referrer: 1, createdAt: -1 });
referralSchema.index({ referredUser: 1 });

const Referral = mongoose.model("Referral", referralSchema);

module.exports = Referral;