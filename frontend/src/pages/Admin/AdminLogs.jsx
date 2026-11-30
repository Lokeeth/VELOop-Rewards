
import { useEffect, useState } from "react";
import {
  FiActivity,
  FiShield,
  FiSearch,
  FiRefreshCw,
  FiArrowLeft,
  FiArrowRight,
  FiXCircle,
  FiClock,
  FiFileText
} from "react-icons/fi";
import adminAPI from "../../services/adminAPI";
import styles from "./AdminLogs.module.css";

function AdminLogs() {
  const [activeTab, setActiveTab] = useState("audit");
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const endpoint =
          activeTab === "audit"
            ? "/admin/logs/audit"
            : "/admin/logs/activity";

        const response = await adminAPI.get(endpoint, {
          params: {
            page,
            limit: 10,
            ...(search.trim() && { search: search.trim() }),
          },
        });

        const data = response.data;

        setLogs(
          activeTab === "audit"
            ? data.logs || []
            : data.activities || []
        );

        setPagination(data.pagination || {});
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load logs."
        );
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [activeTab, page, search, refreshKey]);

  const changeTab = (tab) => {
    setActiveTab(tab);
    setPage(1);
    setSearch("");
    setLogs([]);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleString();
  };

  const getAdminName = (admin) => {
    if (!admin) return "-";
    return admin.fullName || admin.email || "-";
  };

  const getUserName = (user) => {
    if (!user) return "-";
    return user.fullName || user.userId || user.email || "-";
  };

  const getActivityStatus = (status) => {
    if (status === "completed") return styles.completed;
    if (status === "failed") return styles.failed;
    return styles.otherStatus;
  };

  const totalPages = pagination.totalPages || 1;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiShield />
            ADMIN MANAGEMENT
          </div>
          <h1>Activity & Audit Logs</h1>
          <p>Review administrative actions and user activities.</p>
        </div>

        <button
          className={styles.refreshButton}
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? styles.spinning : ""} />
          Refresh
        </button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <FiFileText />
          </div>
          <div>
            <span>Current Records</span>
            <strong>{pagination.total ?? 0}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.auditIcon}`}>
            <FiShield />
          </div>
          <div>
            <span>Log Category</span>
            <strong>
              {activeTab === "audit" ? "Audit" : "Activity"}
            </strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.pageIcon}`}>
            <FiActivity />
          </div>
          <div>
            <span>Current Page</span>
            <strong>{pagination.page ?? page}</strong>
          </div>
        </div>
      </div>

      <section className={styles.contentCard}>
        <div className={styles.tabs}>
          <button
            className={`${styles.tabButton} ${
              activeTab === "audit" ? styles.activeTab : ""
            }`}
            onClick={() => changeTab("audit")}
          >
            <FiShield />
            Admin Audit Logs
          </button>

          <button
            className={`${styles.tabButton} ${
              activeTab === "activity" ? styles.activeTab : ""
            }`}
            onClick={() => changeTab("activity")}
          >
            <FiActivity />
            User Activity Logs
          </button>
        </div>

        <div className={styles.searchSection}>
          <label htmlFor="logSearch">Search Logs</label>

          <div className={styles.searchWrapper}>
            <FiSearch />
            <input
              id="logSearch"
              type="text"
              placeholder="Search actions, descriptions, records..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            <FiXCircle />
            {error}
          </div>
        )}

        <div className={styles.tableHeader}>
          <div>
            <h2>
              {activeTab === "audit"
                ? "Admin Audit Records"
                : "User Activity Records"}
            </h2>
            <p>
              {activeTab === "audit"
                ? "Track changes made by administrators."
                : "Review recorded user activities."}
            </p>
          </div>

          <span className={styles.recordCount}>
            {pagination.total ?? 0} records
          </span>
        </div>

        {loading ? (
          <div className={styles.stateMessage}>
            <FiRefreshCw className={styles.spinning} />
            <p>Loading logs...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className={styles.stateMessage}>
            <FiFileText />
            <h3>No records found</h3>
            <p>
              Try changing your search or selecting another log category.
            </p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            {activeTab === "audit" ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Admin</th>
                    <th>Action</th>
                    <th>Affected Model</th>
                    <th>Reason</th>
                    <th>Change Summary</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td>
                        <strong className={styles.primaryText}>
                          {getAdminName(log.admin)}
                        </strong>
                      </td>

                      <td>
                        <span className={styles.actionBadge}>
                          {log.action || "-"}
                        </span>
                      </td>

                      <td>{log.affectedModel || "-"}</td>

                      <td className={styles.longText}>
                        {log.reason || "-"}
                      </td>

                      <td className={styles.longText}>
                        {log.changeSummary || "-"}
                      </td>

                      <td className={styles.dateCell}>
                        <FiClock />
                        {formatDate(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Activity</th>
                    <th>Description</th>
                    <th>Asset</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td>
                        <strong className={styles.primaryText}>
                          {getUserName(log.user)}
                        </strong>
                      </td>

                      <td>{log.activityType || "-"}</td>

                      <td className={styles.longText}>
                        {log.description || "-"}
                      </td>

                      <td>{log.assetType || "-"}</td>

                      <td className={styles.amountCell}>
                        {log.amount ?? "-"}
                      </td>

                      <td>
                        <span
                          className={`${styles.statusBadge} ${getActivityStatus(log.status)}`}
                        >
                          {log.status || "Unknown"}
                        </span>
                      </td>

                      <td className={styles.dateCell}>
                        <FiClock />
                        {formatDate(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        <div className={styles.pagination}>
          <span className={styles.totalRecords}>
            Total records: <strong>{pagination.total ?? 0}</strong>
          </span>

          <div className={styles.paginationControls}>
            <button
              onClick={() => setPage((prev) => prev - 1)}
              disabled={page <= 1 || loading}
            >
              <FiArrowLeft />
              Previous
            </button>

            <span>
              Page <strong>{pagination.page ?? page}</strong> of{" "}
              <strong>{totalPages}</strong>
            </span>

            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={loading || page >= totalPages}
            >
              Next
              <FiArrowRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminLogs;
