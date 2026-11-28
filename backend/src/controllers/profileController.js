const User = require("../models/User");
const Wallet = require("../models/Wallet");

// Get the logged-in user's profile
const getMyProfile = async (req, res) => {
  try {
    // Temporary development check.
    // Authentication middleware will provide req.user later.
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const user = await User.findById(req.user.id).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const wallet = await Wallet.findOne({
      user: user._id,
    });

    return res.status(200).json({
      success: true,
      profile: {
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || "",
        referralCode: user.referralCode,
        accountStatus: user.accountStatus,
        memberSince: user.createdAt,
      },
      rewards: wallet
        ? wallet.balances
        : {
            VEs: 0,
            SVEs: 0,
            gems: 0,
            tokens: 0,
          },
    });
  } catch (error) {
    console.error("Profile API error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile",
    });
  }
};


const updateMyProfile = async (req, res) => {
    try {
        const { fullName, phone } = req.body;

        // Only allow these two fields to be updated
        if (fullName === undefined && phone === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide a name or phone number to update."
            });
        }

        const updates = {};

        if (fullName !== undefined) {
            if (
                typeof fullName !== "string" ||
                fullName.trim().length < 2 ||
                fullName.trim().length > 60
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Name must contain between 2 and 60 characters."
                });
            }

            updates.fullName = fullName.trim();
        }

        if (phone !== undefined) {
            if (
                typeof phone !== "string" ||
                !/^[0-9+() -]{7,20}$/.test(phone.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid phone number."
                });
            }

            updates.phone = phone.trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            profile: {
                userId: user.userId,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                referralCode: user.referralCode,
                accountStatus: user.accountStatus,
                memberSince: user.createdAt
            }
        });

    } catch (error) {
        console.error("Profile update error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
};


module.exports = {
  getMyProfile, updateMyProfile
};