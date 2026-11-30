
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiUser,
  FiCreditCard,
  FiTrendingUp,
  FiUsers,
  FiClock,
  FiActivity,
  FiPhone,
  FiCalendar,
  FiMail,
  FiHash,
  FiGift,
  FiAlertCircle
} from "react-icons/fi";

import adminAPI from "../../services/adminAPI";
import styles from "./AdminUserDetails.module.css";

const AdminUserDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminAPI.get(
          `/admin/users/${userId}/details`
        );

        setDetails(response.data);
      } catch (err) {
        console.error("User details error:", err);

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminInfo");
          navigate("/admin/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load user details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId, navigate]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  const getStatusClass = (status) => {
    const classes = {
      active: styles.active,
      inactive: styles.inactive,
      suspended: styles.suspended,
      pending: styles.pending,
      successful: styles.successful,
      rejected: styles.rejected,
      approved: styles.approved,
      completed: styles.completed,
      failed: styles.failed
    };

    return classes[status?.toLowerCase()] || styles.unknown;
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading user details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <button
          className={styles.backButton}
          onClick={() => navigate("/admin/users")}
        >
          <FiArrowLeft />
          Back to Users
        </button>

        <div className={styles.errorState}>
          <FiAlertCircle />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!details?.user) {
    return (
      <div className={styles.page}>
        <button
          className={styles.backButton}
          onClick={() => navigate("/admin/users")}
        >
          <FiArrowLeft />
          Back to Users
        </button>

        <div className={styles.emptyState}>
          <FiUser />
          <h3>User details not found</h3>
        </div>
      </div>
    );
  }

  const {
    user,
    wallet,
    progression,
    referrals,
    withdrawals,
    recentActivities
  } = details;

  const currentXP = Number(progression?.currentXP || 0);
  const currentLevel = progression?.currentLevel;
  const nextLevel = progression?.nextLevel;

  const levelStartXP = Number(currentLevel?.requiredXP || 0);
  const nextLevelXP = Number(nextLevel?.requiredXP || 0);

  const progressPercentage = nextLevel
    ? Math.min(
        100,
        Math.max(
          0,
          ((currentXP - levelStartXP) /
            Math.max(nextLevelXP - levelStartXP, 1)) *
            100
        )
      )
    : 100;

  const balances = wallet?.balances || {};
  const reserved = wallet?.reservedBalances || {};
  const referralStats = referrals?.stats || {};

  const walletItems = [
    { label: "VE Balance", value: balances.VEs, symbol: "VE" },
    { label: "SVE Balance", value: balances.SVEs, symbol: "SVE" },
    { label: "Gems", value: balances.gems, symbol: "G" },
    { label: "Tokens", value: balances.tokens, symbol: "T" }
  ];

  const referralItems = [
    { label: "Total", value: referralStats.total },
    { label: "Successful", value: referralStats.successful },
    { label: "Pending", value: referralStats.pending },
    { label: "Rejected", value: referralStats.rejected }
  ];

  const getInitial = (name) =>
    (name || "U").charAt(0).toUpperCase();

  return (
    <div className={styles.page}>
      {/* PAGE HEADER */}
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.eyebrow}>
            <FiUser />
            USER MANAGEMENT
          </div>
          <h1>User Details</h1>
          <p>Complete account information and user activity overview.</p>
        </div>

        <button
          className={styles.backButton}
          onClick={() => navigate("/admin/users")}
        >
          <FiArrowLeft />
          Back to Users
        </button>
      </header>

      {/* PROFILE CARD */}
      <section className={styles.profileCard}>
        <div className={styles.profileTop}>
          <div className={styles.profileIdentity}>
            <div className={styles.profileAvatar}>
              {getInitial(user.fullName)}
            </div>

            <div className={styles.profileName}>
              <h2>{user.fullName}</h2>
              <p>{user.email}</p>
              <span className={styles.userId}>
                <FiHash />
                {user.userId}
              </span>
            </div>
          </div>

          <span
            className={`${styles.statusBadge} ${getStatusClass(
              user.accountStatus
            )}`}
          >
            <span className={styles.statusDot}></span>
            {user.accountStatus}
          </span>
        </div>

        <div className={styles.profileDivider}></div>

        <div className={styles.profileInfoGrid}>
          <div className={styles.infoItem}>
            <FiPhone />
            <div>
              <span>Phone Number</span>
              <strong>{user.phone || "Not provided"}</strong>
            </div>
          </div>

          <div className={styles.infoItem}>
            <FiGift />
            <div>
              <span>Referral Code</span>
              <strong>{user.referralCode || "—"}</strong>
            </div>
          </div>

          <div className={styles.infoItem}>
            <FiCalendar />
            <div>
              <span>Joined Date</span>
              <strong>{formatDate(user.createdAt)}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* WALLET OVERVIEW */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiCreditCard />
          </div>
          <div>
            <h2>Wallet Overview</h2>
            <p>Current reward balances for this account.</p>
          </div>
        </div>

        <div className={styles.walletGrid}>
          {walletItems.map((item) => (
            <div className={styles.walletCard} key={item.label}>
              <div className={styles.walletCardTop}>
                <span>{item.label}</span>
                <span className={styles.walletSymbol}>
                  {item.symbol}
                </span>
              </div>
              <strong>{formatAmount(item.value)}</strong>
            </div>
          ))}
        </div>

        <div className={styles.reservedCard}>
          <h3>Reserved Balances</h3>
          <div className={styles.reservedGrid}>
            <div>
              <span>Reserved VEs</span>
              <strong>{formatAmount(reserved.VEs)}</strong>
            </div>
            <div>
              <span>Reserved SVEs</span>
              <strong>{formatAmount(reserved.SVEs)}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* LEVEL PROGRESSION */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiTrendingUp />
          </div>
          <div>
            <h2>Level Progression</h2>
            <p>Current experience points and level progress.</p>
          </div>
        </div>

        <div className={styles.levelCard}>
          <div className={styles.levelTop}>
            <div>
              <span>Current Level</span>
              <h3>{currentLevel?.levelName || "Not assigned"}</h3>
            </div>

            <div className={styles.xpDisplay}>
              <span>Current XP</span>
              <h3>{formatAmount(currentXP)} XP</h3>
            </div>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progressPercentage}%` }}
              role="progressbar"
              aria-valuenow={progressPercentage}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>

          <div className={styles.progressInfo}>
            <span>
              {nextLevel
                ? `Next: ${nextLevel.levelName}`
                : "Highest configured level"}
            </span>

            <span>
              {nextLevel
                ? `${formatAmount(
                    progression?.xpToNextLevel
                  )} XP remaining`
                : "Maximum level reached"}
            </span>
          </div>
        </div>
      </section>

      {/* REFERRAL OVERVIEW */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiUsers />
          </div>
          <div>
            <h2>Referral Overview</h2>
            <p>Referral statistics and referral relationships.</p>
          </div>
        </div>

        <div className={styles.referralGrid}>
          {referralItems.map((item) => (
            <div className={styles.referralCard} key={item.label}>
              <span>{item.label}</span>
              <strong>{formatAmount(item.value)}</strong>
            </div>
          ))}
        </div>

        <div className={styles.subSection}>
          <h3>Referred By</h3>

          {referrals?.referredBy ? (
            <div className={styles.referredCard}>
              <div>
                <strong>
                  {referrals.referredBy.referrer?.fullName || "—"}
                </strong>
                <span>
                  Referral Code:{" "}
                  {referrals.referredBy.referralCodeUsed || "—"}
                </span>
              </div>

              <span
                className={`${styles.statusBadge} ${getStatusClass(
                  referrals.referredBy.status
                )}`}
              >
                {referrals.referredBy.status}
              </span>
            </div>
          ) : (
            <p className={styles.noData}>
              No referral information available.
            </p>
          )}
        </div>

        <div className={styles.subSection}>
          <h3>Referrals Made</h3>

          {referrals?.made?.length > 0 ? (
            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Referred User</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.made.map((referral) => (
                    <tr key={referral._id}>
                      <td>{referral.referredUser?.fullName || "—"}</td>
                      <td>{referral.referredUser?.email || "—"}</td>
                      <td>
                        <span
                          className={`${styles.statusBadge} ${getStatusClass(
                            referral.status
                          )}`}
                        >
                          {referral.status}
                        </span>
                      </td>
                      <td>{formatDate(referral.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className={styles.noData}>
              No referrals made by this user.
            </p>
          )}
        </div>
      </section>

      {/* WITHDRAWAL HISTORY */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiClock />
          </div>
          <div>
            <h2>Withdrawal History</h2>
            <p>Previous withdrawal requests for this user.</p>
          </div>
        </div>

        {withdrawals?.length > 0 ? (
          <div className={styles.tableWrapper}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Requested Date</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((withdrawal) => (
                  <tr key={withdrawal._id}>
                    <td>{withdrawal.assetType}</td>
                    <td>{formatAmount(withdrawal.amount)}</td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(
                          withdrawal.status
                        )}`}
                      >
                        {withdrawal.status}
                      </span>
                    </td>
                    <td>{formatDate(withdrawal.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.noData}>
            No withdrawal records available.
          </p>
        )}
      </section>

      {/* RECENT ACTIVITY */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiActivity />
          </div>
          <div>
            <h2>Recent Activity</h2>
            <p>Latest recorded actions and transactions.</p>
          </div>
        </div>

        {recentActivities?.length > 0 ? (
          <div className={styles.tableWrapper}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.map((activity) => (
                  <tr key={activity._id}>
                    <td>{activity.description}</td>
                    <td>{activity.activityType}</td>
                    <td>
                      {activity.amount != null
                        ? `${formatAmount(activity.amount)} ${
                            activity.assetType || ""
                          }`
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(
                          activity.status
                        )}`}
                      >
                        {activity.status || "—"}
                      </span>
                    </td>
                    <td>{formatDate(activity.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.noData}>
            No recent activities available.
          </p>
        )}
      </section>
    </div>
  );
};

export default AdminUserDetails;
