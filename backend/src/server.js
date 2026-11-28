const profileRoutes = require("./routes/profileRoutes");
const authRoutes = require("./routes/authRoutes");
const referralRoutes = require("./routes/referralRoutes");
const withdrawalRoutes = require("./routes/withdrawalRoutes");
const levelRoutes = require("./routes/levelRoutes");
const achievementRoutes = require("./routes/achievementRoutes");
const activityRoutes = require("./routes/activityRoutes");
const walletRoutes = require("./routes/walletRoutes");
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminWithdrawalRoutes = require("./routes/adminWithdrawalRoutes");
const adminWalletRoutes = require("./routes/adminWalletRoutes");
const adminReferralRoutes = require("./routes/adminReferralRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const adminLevelRoutes = require("./routes/adminLevelRoutes");
const adminAchievementRoutes = require("./routes/adminAchievementRoutes");
const adminLogRoutes = require("./routes/adminLogRoutes");




const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/withdrawals", withdrawalRoutes);
app.use("/api/levels", levelRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/withdrawals", adminWithdrawalRoutes);
app.use("/api/admin/wallet", adminWalletRoutes);
app.use("/api/admin/referrals", adminReferralRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/levels", adminLevelRoutes);
app.use("/api/admin/achievements", adminAchievementRoutes);
app.use("/api/admin/logs", adminLogRoutes);




app.get("/", (req, res) => {
    res.send("VELOop Rewards Backend is running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();