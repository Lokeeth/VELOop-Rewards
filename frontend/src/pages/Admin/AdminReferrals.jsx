
import { useEffect, useState } from "react";
import {
  FiUsers,
  FiSearch,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiUser,
  FiArrowLeft,
  FiArrowRight,
  FiGitBranch
} from "react-icons/fi";
import adminAPI from "../../services/adminAPI";
import styles from "./AdminReferrals.module.css";

function AdminReferrals() {
  const [referrals, setReferrals] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchReferrals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminAPI.get("/admin/referrals", {
        params: {
          search: search.trim(),
          status,
          page,
          limit: 10
        }
      });

      setReferrals(response.data.referrals || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch referral records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferrals();
  }, [status, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);

    // Fetch immediately using the current search value.
    fetchReferrals();
  };

  const handleReset = () => {
    setSearch("");
    setStatus("");
    setPage(1);
    setMessage("");
    setError("");

    // Refresh with cleared filters.
    if (status === "" && page === 1) {
      fetchReferralsWithReset();
    }
  };

  const fetchReferralsWithReset = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminAPI.get("/admin/referrals", {
        params: {
          search: "",
          status: "",
          page: 1,
          limit: 10
        }
      });

      setReferrals(response.data.referrals || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch referral records."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (referralId, newStatus) => {
    const reason = window.prompt(
      `Enter the reason for marking this referral as ${newStatus}:`
    );

    if (!reason || !reason.trim()) {
      return;
    }

    try {
      setMessage("");
      setError("");

      const response = await adminAPI.patch(
        `/admin/referrals/${referralId}/status`,
        {
          status: newStatus,
          reason: reason.trim()
        }
      );

      setMessage(response.data.message || "Referral status updated.");
      await fetchReferrals();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update referral status."
      );
    }
  };

  const getStatusClass = (value) => {
    switch (value) {
      case "successful":
        return styles.successful;
      case "rejected":
        return styles.rejected;
      default:
        return styles.pending;
    }
  };

  const totalPages = pagination.totalPages || 1;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiGitBranch />
            ADMIN MANAGEMENT
          </div>
          <h1>Referral Management</h1>
          <p>Monitor referrals and manage their approval status.</p>
        </div>

        <button
          className={styles.refreshButton}
          onClick={fetchReferrals}
          disabled={loading}
        >
          <FiRefreshCw className={loading ? styles.spinning : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <FiXCircle />
          {error}
        </div>
      )}

      {message && (
        <div className={styles.successMessage}>
          <FiCheckCircle />
          {message}
        </div>
      )}

      <div className={styles.summaryCard}>
        <div className={styles.summaryIcon}>
          <FiUsers />
        </div>
        <div>
          <span>Total Referrals</span>
          <strong>{pagination.total || 0}</strong>
        </div>
      </div>

      <section className={styles.filterCard}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Search & Filters</h2>
            <p>Find referral records using user details or status.</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className={styles.filterForm}>
          <div className={styles.field}>
            <label htmlFor="referralSearch">Search referrals</label>
            <div className={styles.inputWrapper}>
              <FiSearch />
              <input
                id="referralSearch"
                type="text"
                placeholder="Name, email or referral code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="referralStatus">Filter by status</label>
            <select
              id="referralStatus"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Referrals</option>
              <option value="pending">Pending</option>
              <option value="successful">Successful</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className={styles.filterActions}>
            <button
              type="submit"
              className={styles.searchButton}
              disabled={loading}
            >
              <FiSearch />
              Search
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Referral Records</h2>
            <p>Review referrers, referred users and referral status.</p>
          </div>
          <span className={styles.recordCount}>
            {pagination.total || 0} records
          </span>
        </div>

        {loading ? (
          <div className={styles.stateMessage}>
            <FiRefreshCw className={styles.spinning} />
            <p>Loading referrals...</p>
          </div>
        ) : referrals.length === 0 ? (
          <div className={styles.stateMessage}>
            <FiGitBranch />
            <h3>No referral records found</h3>
            <p>Try changing your search or filter settings.</p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Referrer</th>
                  <th>Referred User</th>
                  <th>Referral Code</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {referrals.map((referral) => (
                  <tr key={referral._id}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.userAvatar}>
                          <FiUser />
                        </div>
                        <div>
                          <strong>
                            {referral.referrer?.fullName || "Unknown"}
                          </strong>
                          <span>
                            {referral.referrer?.email || "No email"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.userAvatar}>
                          <FiUser />
                        </div>
                        <div>
                          <strong>
                            {referral.referredUser?.fullName || "Unknown"}
                          </strong>
                          <span>
                            {referral.referredUser?.email || "No email"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={styles.referralCode}>
                        {referral.referralCodeUsed || "—"}
                      </span>
                    </td>

                    <td>
                      <span className={`${styles.statusBadge} ${getStatusClass(referral.status)}`}>
                        {referral.status === "pending" && <FiClock />}
                        {referral.status === "successful" && <FiCheckCircle />}
                        {referral.status === "rejected" && <FiXCircle />}
                        {referral.status || "Unknown"}
                      </span>
                    </td>

                    <td className={styles.dateCell}>
                      {referral.createdAt
                        ? new Date(referral.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      {referral.status === "pending" ? (
                        <div className={styles.actionButtons}>
                          <button
                            className={styles.approveButton}
                            onClick={() =>
                              updateStatus(referral._id, "successful")
                            }
                          >
                            <FiCheckCircle />
                            Approve
                          </button>

                          <button
                            className={styles.rejectButton}
                            onClick={() =>
                              updateStatus(referral._id, "rejected")
                            }
                          >
                            <FiXCircle />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className={styles.noAction}>
                          No actions available
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.pagination}>
          <button
            onClick={() => setPage((current) => current - 1)}
            disabled={page <= 1 || loading}
          >
            <FiArrowLeft />
            Previous
          </button>

          <span>
            Page <strong>{pagination.page || page}</strong> of{" "}
            <strong>{totalPages}</strong>
          </span>

          <button
            onClick={() => setPage((current) => current + 1)}
            disabled={page >= totalPages || loading}
          >
            Next
            <FiArrowRight />
          </button>
        </div>
      </section>
    </div>
  );
}

export default AdminReferrals;
