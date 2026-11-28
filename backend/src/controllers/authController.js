
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const mongoose = require("mongoose");

const User = require("../models/User");
const Wallet = require("../models/Wallet");
const Referral = require("../models/Referral");

const registerUser = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { fullName, email, password, referralCode } = req.body;

        // 1. Validate input
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        // 2. Check existing email
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // 3. Validate referral code, if provided
        let referrer = null;

        if (referralCode && referralCode.trim()) {
            referrer = await User.findOne({
                referralCode: referralCode.trim().toUpperCase()
            });

            if (!referrer) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid referral code."
                });
            }
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 5. Generate member ID and referral code
        const userId = `VELOOP-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
        const newReferralCode = crypto.randomBytes(5).toString("hex").toUpperCase();

        let newUser;

        // 6. Create user, wallet and referral record atomically
        await session.withTransaction(async () => {
            const createdUsers = await User.create([{
                userId,
                fullName: fullName.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                referralCode: newReferralCode
            }], { session });

            newUser = createdUsers[0];

            // Create empty wallet
            await Wallet.create([{
                user: newUser._id,
                balances: {
                    VEs: 0,
                    SVEs: 0,
                    gems: 0,
                    tokens: 0
                },
                reservedBalances: {
                    VEs: 0,
                    SVEs: 0
                }
            }], { session });

            // Create pending referral record
            if (referrer) {
                await Referral.create([{
                    referrer: referrer._id,
                    referredUser: newUser._id,
                    referralCodeUsed: referralCode.trim().toUpperCase(),
                    status: "pending"
                }], { session });
            }
        });

        // 7. Generate JWT
        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            token,
            user: {
                userId: newUser.userId,
                fullName: newUser.fullName,
                email: newUser.email,
                referralCode: newUser.referralCode
            }
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A duplicate account identifier was generated. Please try again."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });

    } finally {
        await session.endSession();
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                userId: user.userId,
                fullName: user.fullName,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
};


const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password."
            });
        }

        const user = await User.findById(req.user.id).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again."
        });

    } catch (error) {
        console.error("Change password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to change password. Please try again."
        });
    }
};

module.exports = { registerUser, loginUser, changePassword };
