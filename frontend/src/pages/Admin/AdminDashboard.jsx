
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiShare2,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiCreditCard,
  FiDollarSign,
  FiGrid,
  FiGift,
  FiAward,
  FiActivity,
  FiLogOut,
  FiShield,
  FiRefreshCw
} from "react-icons/fi";

import adminAPI from "../../services/adminAPI";
import styles from "./AdminDashboard.module.css";

function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();

  const adminInfo = JSON.parse(
    sessionStorage.getItem("adminInfo") || "{}"
  );

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminAPI.get("/admin/dashboard/stats");
        setStats(response.data.stats);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminInfo");
          onLogout();
          navigate("/admin/login", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [navigate, onLogout]);

  const handleLogout = () => {
    onLogout();
    navigate("/admin/login", { replace: true });
  };

  const statistics = [
    {
      title: "Total Users",
      value: stats?.users?.total,
      description: "All registered users",
      icon: FiUsers,
      color: "blue"
    },
    {
      title: "Active Users",
      value: stats?.users?.active,
      description: "Currently active accounts",
      icon: FiUserCheck,
      color: "green"
    },
    {
      title: "Suspended Users",
      value: stats?.users?.suspended,
      description: "Suspended accounts",
      icon: FiUserX,
      color: "red"
    },
    {
      title: "Total Referrals",
      value: stats?.referrals?.total,
      description: "All referral records",
      icon: FiShare2,
      color: "purple"
    },
    {
      title: "Pending Referrals",
      value: stats?.referrals?.pending,
      description: "Awaiting review",
      icon: FiClock,
      color: "orange"
    },
    {
      title: "Successful Referrals",
      value: stats?.referrals?.successful,
      description: "Qualified referrals",
      icon: FiCheckCircle,
      color: "green"
    },
    {
      title: "Rejected Referrals",
      value: stats?.referrals?.rejected,
      description: "Rejected referral records",
      icon: FiXCircle,
      color: "red"
    },
    {
      title: "Pending Withdrawals",
      value: stats?.withdrawals?.pending,
      description: "Awaiting admin review",
      icon: FiClock,
      color: "orange"
    },
    {
      title: "Approved Withdrawals",
      value: stats?.withdrawals?.approved,
      description: "Approved requests",
      icon: FiCreditCard,
      color: "blue"
    },
    {
      title: "Completed Withdrawals",
      value: stats?.withdrawals?.completed,
      description: "Completed requests",
      icon: FiDollarSign,
      color: "green"
    }
  ];

  const managementItems = [
    {
      title: "User Management",
      description: "View, search and manage registered users.",
      icon: FiUsers,
      target: "/admin/users",
      color: "blue",
      action: "Manage Users"
    },
    {
      title: "Referral Management",
      description: "View, search and manage user referrals.",
      icon: FiShare2,
      target: "/admin/referrals",
      color: "purple",
      action: "Manage Referrals"
    },
    {
      title: "Withdrawal Management",
      description: "Review, approve, reject and complete withdrawal requests.",
      icon: FiCreditCard,
      target: "/admin/withdrawals",
      color: "orange",
      action: "Manage Withdrawals"
    },
    {
      title: "Wallet Management",
      description: "Credit or debit user reward balances with audit tracking.",
      icon: FiDollarSign,
      target: "/admin/wallet",
      color: "green",
      action: "Manage Wallet"
    },
    {
      title: "Level Configuration",
      description: "Manage user levels and XP requirements.",
      icon: FiGrid,
      target: "/admin/levels",
      color: "blue",
      action: "Manage Levels"
    },
    {
      title: "Achievement Management",
      description: "Create and manage user achievements.",
      icon: FiAward,
      target: "/admin/achievements",
      color: "purple",
      action: "Manage Achievements"
    },
    {
      title: "Activity & Audit Logs",
      description: "Monitor admin actions and user activity records.",
      icon: FiActivity,
      target: "/admin/logs",
      color: "orange",
      action: "View Logs"
    }
  ];

  return (
    <div className={styles.dashboard}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiShield /> ADMIN CONTROL CENTER
          </div>

          <h1>Dashboard Overview</h1>

          <p>Monitor and manage your VELOop Rewards platform.</p>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.adminProfile}>
            <div className={styles.avatar}>
              {(adminInfo.fullName || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{adminInfo.fullName || "Admin"}</strong>
              <span>{adminInfo.role || "Administrator"}</span>
            </div>
          </div>

          <button
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            <FiLogOut />
            Logout
          </button>
        </div>
      </header>

      {/* ADMIN INFORMATION */}
      <section className={styles.adminInfo}>
        <div className={styles.infoIcon}>
          <FiShield />
        </div>

        <div className={styles.infoDetails}>
          <span>Signed in as administrator</span>
          <strong>{adminInfo.fullName || "Admin"}</strong>
          <p>{adminInfo.email || "-"}</p>
        </div>

        <div className={styles.roleBadge}>
          {adminInfo.role || "Admin"}
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>PLATFORM INSIGHTS</span>
            <h2>Dashboard Statistics</h2>
            <p>Overview of users, referrals and withdrawals.</p>
          </div>

          <button
            className={styles.refreshButton}
            onClick={() => window.location.reload()}
            title="Refresh dashboard"
          >
            <FiRefreshCw />
            Refresh
          </button>
        </div>

        <div className={styles.statsGrid}>
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <article className={styles.statCard} key={item.title}>
                <div className={styles.statTop}>
                  <span>{item.title}</span>

                  <div className={`${styles.statIcon} ${styles[item.color]}`}>
                    <Icon />
                  </div>
                </div>

                <h3>
                  {loading ? "..." : item.value ?? 0}
                </h3>

                <p>{item.description}</p>
              </article>
            );
          })}
        </div>

        {loading && (
          <p className={styles.loadingText}>
            Loading dashboard statistics...
          </p>
        )}
      </section>

      {/* MANAGEMENT */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>ADMIN TOOLS</span>
            <h2>Management Center</h2>
            <p>Access and manage platform operations.</p>
          </div>
        </div>

        <div className={styles.managementGrid}>
          {managementItems.map((item) => {
            const Icon = item.icon;

            return (
              <article className={styles.managementCard} key={item.title}>
                <div className={`${styles.managementIcon} ${styles[item.color]}`}>
                  <Icon />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <button
                  onClick={() => navigate(item.target)}
                  className={styles.managementButton}
                >
                  {item.action}
                  <span>→</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <footer className={styles.footer}>
        VELOop Rewards · Administration Panel
      </footer>
    </div>
  );
}

export default AdminDashboard;
