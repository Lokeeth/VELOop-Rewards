
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiClock,
  FiCreditCard,
  FiEye,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiFilter,
  FiUser,
  FiCalendar,
  FiHash
} from "react-icons/fi";

import adminAPI from "../../services/adminAPI";
import styles from "./AdminWithdrawals.module.css";

function AdminWithdrawals() {
  const navigate = useNavigate();

  const [withdrawals, setWithdrawals] = useState([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [action, setAction] = useState("");
  const [reason, setReason] = useState("");
  const [processing, setProcessing] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminAPI.get("/admin/withdrawals", {
          params: {
            status: status || undefined,
            page,
            limit: 10
          }
        });

        setWithdrawals(response.data.withdrawals || []);
        setPagination(response.data.pagination || {});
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
          "Unable to load withdrawal requests."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWithdrawals();
  }, [status, page, navigate, refreshKey]);

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const openActionDialog = (withdrawal, selectedAction) => {
    setSelectedWithdrawal(withdrawal);
    setAction(selectedAction);
    setReason("");
    setError("");
    setSuccess("");
  };

  const openDetailsDialog = (withdrawal) => {
    setSelectedWithdrawal(withdrawal);
    setAction("details");
    setError("");
  };

  const closeActionDialog = () => {
    if (processing) return;

    setSelectedWithdrawal(null);
    setAction("");
    setReason("");
    setError("");
  };

  const handleAction = async () => {
    if (!selectedWithdrawal) return;

    if (action === "reject" && !reason.trim()) {
      setError("A rejection reason is required.");
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      const endpoints = {
        approve: `/admin/withdrawals/${selectedWithdrawal._id}/approve`,
        reject: `/admin/withdrawals/${selectedWithdrawal._id}/reject`,
        complete: `/admin/withdrawals/${selectedWithdrawal._id}/complete`
      };

      const defaultReasons = {
        approve: "Approved by admin.",
        complete: "Withdrawal completed after payout confirmation."
      };

      const response = await adminAPI.patch(
        endpoints[action],
        {
          reason: reason.trim() || defaultReasons[action]
        }
      );

      setSuccess(response.data.message);

      setSelectedWithdrawal(null);
      setAction("");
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
        "Unable to process withdrawal request."
      );
    } finally {
      setProcessing(false);
    }
  };

  const getStatusClass = (withdrawalStatus) => {
    const classes = {
      pending: styles.pending,
      approved: styles.approved,
      rejected: styles.rejected,
      failed: styles.failed,
      completed: styles.completed
    };

    return classes[withdrawalStatus?.toLowerCase()] || styles.unknown;
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleString("en-IN");
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  const actionLabels = {
    approve: "Approve Withdrawal",
    reject: "Reject Withdrawal",
    complete: "Complete Withdrawal"
  };

  const totalRequests = pagination.total ?? 0;
  const totalPages = pagination.totalPages ?? 1;

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiCreditCard />
            FINANCIAL MANAGEMENT
          </div>

          <h1>Withdrawal Management</h1>

          <p>Review and manage user withdrawal requests.</p>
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
          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <FiX />
          </button>
        </div>
      )}

      {error && !selectedWithdrawal && (
        <div className={styles.errorMessage}>
          <FiAlertCircle />
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            aria-label="Dismiss error message"
          >
            <FiX />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <section className={styles.summaryCard}>
        <div className={styles.summaryIcon}>
          <FiCreditCard />
        </div>

        <div>
          <span>Total Withdrawal Requests</span>
          <strong>{loading ? "..." : totalRequests}</strong>
          <p>Requests matching the selected filter</p>
        </div>
      </section>

      {/* FILTER */}
      <section className={styles.filterCard}>
        <div className={styles.filterHeading}>
          <div>
            <h2>Filter Requests</h2>
            <p>View withdrawal requests by their current status.</p>
          </div>

          <FiFilter />
        </div>

        <div className={styles.filterControls}>
          <label htmlFor="withdrawal-status">
            Withdrawal Status
          </label>

          <select
            id="withdrawal-status"
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
          >
            <option value="">All Withdrawals</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </section>

      {/* WITHDRAWAL TABLE */}
      <section className={styles.tableCard}>
        <div className={styles.tableHeading}>
          <div>
            <h2>Withdrawal Requests</h2>
            <p>Review user requests and take the appropriate action.</p>
          </div>

          <span className={styles.totalBadge}>
            {totalRequests} Requests
          </span>
        </div>

        {loading ? (
          <div className={styles.emptyState}>
            <div className={styles.spinner}></div>
            <p>Loading withdrawal requests...</p>
          </div>
        ) : withdrawals.length === 0 ? (
          <div className={styles.emptyState}>
            <FiCreditCard />
            <h3>No withdrawal requests found</h3>
            <p>There are no requests matching this status.</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.withdrawalTable}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>User ID</th>
                  <th>Asset</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Requested Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {withdrawals.map((withdrawal) => (
                  <tr key={withdrawal._id}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.userAvatar}>
                          {(withdrawal.user?.fullName || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {withdrawal.user?.fullName || "Unknown User"}
                          </strong>
                          <span>
                            {withdrawal.user?.email || "—"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={styles.userId}>
                        {withdrawal.user?.userId || "—"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.assetLabel}>
                        {withdrawal.assetType}
                      </span>
                    </td>

                    <td className={styles.amount}>
                      {formatAmount(withdrawal.amount)}
                    </td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(
                          withdrawal.status
                        )}`}
                      >
                        <span className={styles.statusDot}></span>
                        {withdrawal.status}
                      </span>
                    </td>

                    <td>{formatDate(withdrawal.createdAt)}</td>

                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          className={styles.viewButton}
                          onClick={() => openDetailsDialog(withdrawal)}
                          title="View withdrawal details"
                        >
                          <FiEye />
                          View
                        </button>

                        {withdrawal.status === "pending" && (
                          <>
                            <button
                              className={styles.approveButton}
                              onClick={() =>
                                openActionDialog(withdrawal, "approve")
                              }
                              title="Approve withdrawal"
                            >
                              <FiCheck />
                            </button>

                            <button
                              className={styles.rejectButton}
                              onClick={() =>
                                openActionDialog(withdrawal, "reject")
                              }
                              title="Reject withdrawal"
                            >
                              <FiX />
                            </button>
                          </>
                        )}

                        {withdrawal.status === "approved" && (
                          <>
                            <button
                              className={styles.approveButton}
                              onClick={() =>
                                openActionDialog(withdrawal, "complete")
                              }
                              title="Complete withdrawal"
                            >
                              <FiCheck />
                            </button>

                            <button
                              className={styles.rejectButton}
                              onClick={() =>
                                openActionDialog(withdrawal, "reject")
                              }
                              title="Reject withdrawal"
                            >
                              <FiX />
                            </button>
                          </>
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
            Page {pagination.page ?? 1} of {totalPages}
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
              disabled={page >= totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
              <FiChevronRight />
            </button>
          </div>
        </div>
      </section>

      {/* WITHDRAWAL DETAILS MODAL */}
      {selectedWithdrawal && action === "details" && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeActionDialog();
          }}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="withdrawal-details-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>REQUEST INFORMATION</span>
                <h2 id="withdrawal-details-title">
                  Withdrawal Details
                </h2>
              </div>

              <button
                onClick={closeActionDialog}
                aria-label="Close details"
              >
                <FiX />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.detailGrid}>
                <div className={styles.detailItem}>
                  <FiUser />
                  <div>
                    <span>User Name</span>
                    <strong>
                      {selectedWithdrawal.user?.fullName || "—"}
                    </strong>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiCreditCard />
                  <div>
                    <span>Email</span>
                    <strong>
                      {selectedWithdrawal.user?.email || "—"}
                    </strong>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiHash />
                  <div>
                    <span>User ID</span>
                    <strong>
                      {selectedWithdrawal.user?.userId || "—"}
                    </strong>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiHash />
                  <div>
                    <span>Withdrawal ID</span>
                    <strong className={styles.breakText}>
                      {selectedWithdrawal._id}
                    </strong>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiCreditCard />
                  <div>
                    <span>Asset Type</span>
                    <strong>{selectedWithdrawal.assetType}</strong>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiCreditCard />
                  <div>
                    <span>Amount</span>
                    <strong>
                      {formatAmount(selectedWithdrawal.amount)}
                    </strong>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiCheck />
                  <div>
                    <span>Status</span>
                    <span
                      className={`${styles.statusBadge} ${getStatusClass(
                        selectedWithdrawal.status
                      )}`}
                    >
                      {selectedWithdrawal.status}
                    </span>
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <FiCalendar />
                  <div>
                    <span>Requested Date</span>
                    <strong>
                      {formatDate(selectedWithdrawal.createdAt)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className={styles.rejectionBox}>
                <span>Rejection Reason</span>
                <p>
                  {selectedWithdrawal.rejectionReason || "—"}
                </p>
              </div>

              <div className={styles.historySection}>
                <h3>Status History</h3>

                {selectedWithdrawal.statusHistory?.length > 0 ? (
                  <div className={styles.historyList}>
                    {selectedWithdrawal.statusHistory.map(
                      (history, index) => (
                        <div
                          className={styles.historyItem}
                          key={index}
                        >
                          <div className={styles.historyTop}>
                            <strong>{history.status}</strong>
                            <span>{formatDate(history.changedAt)}</span>
                          </div>

                          <p>
                            {history.reason || "No additional details"}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className={styles.noData}>
                    No status history available.
                  </p>
                )}
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                className={styles.cancelButton}
                onClick={closeActionDialog}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTION CONFIRMATION MODAL */}
      {selectedWithdrawal && action !== "details" && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeActionDialog();
          }}
        >
          <div
            className={styles.actionModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="withdrawal-action-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>WITHDRAWAL ACTION</span>
                <h2 id="withdrawal-action-title">
                  {actionLabels[action]}
                </h2>
              </div>

              <button
                onClick={closeActionDialog}
                disabled={processing}
                aria-label="Close action dialog"
              >
                <FiX />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.actionSummary}>
                <div>
                  <span>User</span>
                  <strong>
                    {selectedWithdrawal.user?.fullName || "Unknown User"}
                  </strong>
                </div>

                <div>
                  <span>Amount</span>
                  <strong>
                    {formatAmount(selectedWithdrawal.amount)}{" "}
                    {selectedWithdrawal.assetType}
                  </strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong>{selectedWithdrawal.status}</strong>
                </div>
              </div>

              <label htmlFor="withdrawal-reason">
                {action === "reject"
                  ? "Rejection Reason"
                  : "Reason / Admin Note"}
                {action === "reject" && (
                  <span className={styles.required}> *</span>
                )}
              </label>

              <textarea
                id="withdrawal-reason"
                rows="4"
                maxLength={500}
                placeholder={
                  action === "reject"
                    ? "Enter the reason for rejection..."
                    : "Enter an optional note..."
                }
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={processing}
              />

              <div className={styles.characterCount}>
                {reason.length}/500 characters
              </div>

              {error && (
                <div className={styles.modalError}>
                  <FiAlertCircle />
                  {error}
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <button
                className={styles.cancelButton}
                onClick={closeActionDialog}
                disabled={processing}
              >
                Cancel
              </button>

              <button
                className={
                  action === "reject"
                    ? styles.dangerConfirmButton
                    : styles.confirmButton
                }
                onClick={handleAction}
                disabled={
                  processing ||
                  (action === "reject" && !reason.trim())
                }
              >
                {processing ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminWithdrawals;
