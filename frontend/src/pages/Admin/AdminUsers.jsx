
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiSearch,
  FiFilter,
  FiArrowLeft,
  FiEye,
  FiCheck,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiUserCheck,
  FiUserX,
  FiAlertCircle
} from "react-icons/fi";

import adminAPI from "../../services/adminAPI";
import styles from "./AdminUsers.module.css";

function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);
  const [targetStatus, setTargetStatus] = useState("");
  const [reason, setReason] = useState("");
  const [updating, setUpdating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminAPI.get("/admin/users", {
          params: {
            search: search.trim() || undefined,
            status: status || undefined,
            page,
            limit: 10
          }
        });

        setUsers(response.data.users);
        setPagination(response.data.pagination);
      } catch (err) {
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminInfo");
          navigate("/admin/login", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message || "Unable to load users."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [search, status, page, navigate, refreshKey]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const openStatusDialog = (user, newStatus) => {
    setSelectedUser(user);
    setTargetStatus(newStatus);
    setReason("");
    setError("");
    setSuccess("");
  };

  const closeStatusDialog = () => {
    if (updating) return;

    setSelectedUser(null);
    setTargetStatus("");
    setReason("");
    setError("");
  };

  const handleUpdateStatus = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for this status change.");
      return;
    }

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const response = await adminAPI.patch(
        `/admin/users/${selectedUser._id}/status`,
        {
          status: targetStatus,
          reason: reason.trim()
        }
      );

      setSuccess(response.data.message);

      setSelectedUser(null);
      setTargetStatus("");
      setReason("");

      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminInfo");
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to update user account status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const getStatusClass = (userStatus) => {
    if (userStatus === "active") return styles.active;
    if (userStatus === "suspended") return styles.suspended;
    if (userStatus === "inactive") return styles.inactive;
    return styles.unknown;
  };

  const getInitial = (name) =>
    (name || "U").charAt(0).toUpperCase();

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiUsers /> USER ADMINISTRATION
          </div>

          <h1>User Management</h1>

          <p>View, search and manage registered VELOop users.</p>
        </div>

        <button
          className={styles.backButton}
          onClick={() => navigate("/admin/dashboard")}
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>
      </header>

      {/* MESSAGES */}
      {success && (
        <div className={styles.successMessage}>
          <FiCheck />
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Dismiss">
            <FiX />
          </button>
        </div>
      )}

      {error && !selectedUser && (
        <div className={styles.errorMessage}>
          <FiAlertCircle />
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss">
            <FiX />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <section className={styles.summaryCard}>
        <div className={styles.summaryIcon}>
          <FiUsers />
        </div>

        <div>
          <span>Total Registered Users</span>
          <strong>
            {loading ? "..." : pagination.totalUsers ?? 0}
          </strong>
          <p>Users registered on the VELOop platform</p>
        </div>
      </section>

      {/* SEARCH AND FILTER */}
      <section className={styles.filterCard}>
        <div className={styles.filterHeading}>
          <div>
            <h2>Find Users</h2>
            <p>Search users or filter by account status.</p>
          </div>
          <FiFilter />
        </div>

        <div className={styles.filterControls}>
          <div className={styles.searchBox}>
            <FiSearch />
            <input
              type="text"
              placeholder="Search by name, email or user ID..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              aria-label="Search users"
            />
            {search && (
              <button
                onClick={() => handleSearch("")}
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </div>

          <select
            className={styles.statusSelect}
            value={status}
            onChange={(e) => handleStatus(e.target.value)}
            aria-label="Filter by account status"
          >
            <option value="">All Account Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </section>

      {/* USER TABLE */}
      <section className={styles.tableCard}>
        <div className={styles.tableHeading}>
          <div>
            <h2>Registered Users</h2>
            <p>Manage user accounts and account permissions.</p>
          </div>

          <span className={styles.totalBadge}>
            {pagination.totalUsers ?? 0} Users
          </span>
        </div>

        {loading ? (
          <div className={styles.emptyState}>
            <div className={styles.loadingSpinner}></div>
            <p>Loading registered users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className={styles.emptyState}>
            <FiUsers />
            <h3>No users found</h3>
            <p>Try changing your search or account status filter.</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.userTable}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>User ID</th>
                  <th>Contact</th>
                  <th>XP</th>
                  <th>Status</th>
                  <th>Joined Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.userAvatar}>
                          {getInitial(user.fullName)}
                        </div>
                        <strong>{user.fullName}</strong>
                      </div>
                    </td>

                    <td>
                      <span className={styles.userId}>
                        {user.userId}
                      </span>
                    </td>

                    <td>
                      <div className={styles.contactCell}>
                        <span>{user.email}</span>
                        <small>{user.phone || "No phone number"}</small>
                      </div>
                    </td>

                    <td className={styles.xpValue}>
                      {user.currentXP ?? 0}
                    </td>

                    <td>
                      <span className={`${styles.statusBadge} ${getStatusClass(user.accountStatus)}`}>
                        <span className={styles.statusDot}></span>
                        {user.accountStatus}
                      </span>
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          className={styles.viewButton}
                          onClick={() =>
                            navigate(`/admin/users/${user._id}`)
                          }
                          title="View user details"
                        >
                          <FiEye />
                          View
                        </button>

                        {user.accountStatus !== "active" && (
                          <button
                            className={styles.activateButton}
                            onClick={() =>
                              openStatusDialog(user, "active")
                            }
                            title="Activate user"
                          >
                            <FiUserCheck />
                          </button>
                        )}

                        {user.accountStatus !== "suspended" && (
                          <button
                            className={styles.suspendButton}
                            onClick={() =>
                              openStatusDialog(user, "suspended")
                            }
                            title="Suspend user"
                          >
                            <FiUserX />
                          </button>
                        )}

                        {user.accountStatus !== "inactive" && (
                          <button
                            className={styles.deactivateButton}
                            onClick={() =>
                              openStatusDialog(user, "inactive")
                            }
                            title="Deactivate user"
                          >
                            <FiX />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        <div className={styles.pagination}>
          <span>
            Page {pagination.currentPage ?? 1} of{" "}
            {pagination.totalPages ?? 1}
          </span>

          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((previous) => previous - 1)}
            >
              <FiChevronLeft />
              Previous
            </button>

            <button
              disabled={
                page >= (pagination.totalPages || 1) || loading
              }
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
              <FiChevronRight />
            </button>
          </div>
        </div>
      </section>

      {/* STATUS UPDATE MODAL */}
      {selectedUser && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeStatusDialog();
          }}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>ACCOUNT CONTROL</span>
                <h2 id="status-modal-title">Update Account Status</h2>
              </div>

              <button
                onClick={closeStatusDialog}
                disabled={updating}
                aria-label="Close dialog"
              >
                <FiX />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalUser}>
                <div className={styles.userAvatar}>
                  {getInitial(selectedUser.fullName)}
                </div>
                <div>
                  <strong>{selectedUser.fullName}</strong>
                  <span>{selectedUser.email}</span>
                </div>
              </div>

              <div className={styles.statusComparison}>
                <div>
                  <span>Current Status</span>
                  <strong>{selectedUser.accountStatus}</strong>
                </div>
                <div>
                  <span>New Status</span>
                  <strong>{targetStatus}</strong>
                </div>
              </div>

              <label htmlFor="status-reason">
                Reason for status change
              </label>

              <textarea
                id="status-reason"
                rows="4"
                placeholder="Enter the reason for this change..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={updating}
              />

              {error && (
                <div className={styles.modalError}>
                  {error}
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <button
                className={styles.cancelButton}
                onClick={closeStatusDialog}
                disabled={updating}
              >
                Cancel
              </button>

              <button
                className={styles.confirmButton}
                onClick={handleUpdateStatus}
                disabled={updating || !reason.trim()}
              >
                {updating ? "Updating..." : "Confirm Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
