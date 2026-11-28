const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    balances: {
      VEs: {
        type: Number,
        default: 0,
        min: 0,
      },

      SVEs: {
        type: Number,
        default: 0,
        min: 0,
      },

      gems: {
        type: Number,
        default: 0,
        min: 0,
      },

      tokens: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    reservedBalances: {
      VEs: {
        type: Number,
        default: 0,
        min: 0,
      },

      SVEs: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Wallet = mongoose.model("Wallet", walletSchema);

module.exports = Wallet;