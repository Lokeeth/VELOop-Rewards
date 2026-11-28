
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import adminAPI from "../../services/adminAPI";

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

  // Fetch withdrawal requests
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

  // Open action dialog
  const openActionDialog = (withdrawal, selectedAction) => {
    setSelectedWithdrawal(withdrawal);
    setAction(selectedAction);
    setReason("");
    setError("");
    setSuccess("");
  };

  const closeActionDialog = () => {
    if (processing) return;

    setSelectedWithdrawal(null);
    setAction("");
    setReason("");
  };

  // Process withdrawal action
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

  const getStatusBadge = (withdrawalStatus) => {
    const classes = {
      pending: "bg-warning text-dark",
      approved: "bg-primary",
      rejected: "bg-danger",
      failed: "bg-secondary",
      completed: "bg-success"
    };

    return classes[withdrawalStatus] || "bg-secondary";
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

  return (
    <div className="container-fluid p-4">

      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold">Withdrawal Management</h2>
          <p className="text-muted mb-0">
            Review and manage user withdrawal requests.
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      {/* Messages */}
      {success && (
        <div className="alert alert-success alert-dismissible fade show">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          />
        </div>
      )}

      {error && !selectedWithdrawal && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          />
        </div>
      )}

      {/* Status Filter */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-md-4">
            <label className="form-label fw-semibold">
              Filter by Withdrawal Status
            </label>

            <select
              className="form-select"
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

          <div className="col-md-8 text-md-end">
            <span className="text-muted">
              Total Requests: {pagination.total ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Withdrawal Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">

          <h5 className="fw-bold mb-3">
            Withdrawal Requests
          </h5>

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" />
              <p className="text-muted mt-2 mb-0">
                Loading withdrawal requests...
              </p>
            </div>
          ) : withdrawals.length === 0 ? (
            <p className="text-center text-muted py-4">
              No withdrawal requests found.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead className="table-light">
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
                        <div className="fw-semibold">
                          {withdrawal.user?.fullName || "Unknown User"}
                        </div>
                        <small className="text-muted">
                          {withdrawal.user?.email || "—"}
                        </small>
                      </td>

                      <td>
                        {withdrawal.user?.userId || "—"}
                      </td>

                      <td>{withdrawal.assetType}</td>

                      <td className="fw-semibold">
                        {formatAmount(withdrawal.amount)}
                      </td>

                      <td>
                        <span
                          className={`badge ${getStatusBadge(
                            withdrawal.status
                          )}`}
                        >
                          {withdrawal.status}
                        </span>
                      </td>

                      <td>{formatDate(withdrawal.createdAt)}</td>

                      <td>
                        <div className="d-flex flex-wrap gap-2">

                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() =>
                              setSelectedWithdrawal(withdrawal) ||
                              setAction("details")
                            }
                          >
                            View
                          </button>

                          {withdrawal.status === "pending" && (
                            <>
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() =>
                                  openActionDialog(withdrawal, "approve")
                                }
                              >
                                Approve
                              </button>

                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  openActionDialog(withdrawal, "reject")
                                }
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {withdrawal.status === "approved" && (
                            <>
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() =>
                                  openActionDialog(withdrawal, "complete")
                                }
                              >
                                Complete
                              </button>

                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  openActionDialog(withdrawal, "reject")
                                }
                              >
                                Reject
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

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <small className="text-muted">
              Page {pagination.page ?? 1} of{" "}
              {pagination.totalPages ?? 1}
            </small>

            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-primary btn-sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((previous) => previous - 1)}
              >
                Previous
              </button>

              <button
                className="btn btn-outline-primary btn-sm"
                disabled={
                  page >= (pagination.totalPages || 1) || loading
                }
                onClick={() => setPage((previous) => previous + 1)}
              >
                Next
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Withdrawal Details Dialog */}
      {selectedWithdrawal && action === "details" && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Withdrawal Details
                </h5>

                <button
                  className="btn-close"
                  onClick={() => {
                    setSelectedWithdrawal(null);
                    setAction("");
                  }}
                />
              </div>

              <div className="modal-body">
                <div className="row g-3">

                  <div className="col-md-6">
                    <small className="text-muted">User Name</small>
                    <p className="fw-semibold">
                      {selectedWithdrawal.user?.fullName || "—"}
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">Email</small>
                    <p className="fw-semibold">
                      {selectedWithdrawal.user?.email || "—"}
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">User ID</small>
                    <p className="fw-semibold">
                      {selectedWithdrawal.user?.userId || "—"}
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">Withdrawal ID</small>
                    <p className="fw-semibold text-break">
                      {selectedWithdrawal._id}
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">Asset Type</small>
                    <p className="fw-semibold">
                      {selectedWithdrawal.assetType}
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">Amount</small>
                    <p className="fw-semibold">
                      {formatAmount(selectedWithdrawal.amount)}
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">Status</small>
                    <p>
                      <span
                        className={`badge ${getStatusBadge(
                          selectedWithdrawal.status
                        )}`}
                      >
                        {selectedWithdrawal.status}
                      </span>
                    </p>
                  </div>

                  <div className="col-md-6">
                    <small className="text-muted">Requested Date</small>
                    <p className="fw-semibold">
                      {formatDate(selectedWithdrawal.createdAt)}
                    </p>
                  </div>

                  <div className="col-12">
                    <small className="text-muted">
                      Rejection Reason
                    </small>
                    <p className="fw-semibold">
                      {selectedWithdrawal.rejectionReason || "—"}
                    </p>
                  </div>

                  <div className="col-12">
                    <h6 className="fw-bold">Status History</h6>

                    {selectedWithdrawal.statusHistory?.length > 0 ? (
                      <div className="list-group">
                        {selectedWithdrawal.statusHistory.map(
                          (history, index) => (
                            <div
                              className="list-group-item"
                              key={index}
                            >
                              <div className="d-flex justify-content-between flex-wrap gap-2">
                                <strong>{history.status}</strong>
                                <small className="text-muted">
                                  {formatDate(history.changedAt)}
                                </small>
                              </div>

                              <small className="text-muted">
                                {history.reason || "No additional details"}
                              </small>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-muted">
                        No status history available.
                      </p>
                    )}
                  </div>

                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedWithdrawal(null);
                    setAction("");
                  }}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Action Confirmation Dialog */}
      {selectedWithdrawal && action !== "details" && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {actionLabels[action]}
                </h5>

                <button
                  className="btn-close"
                  disabled={processing}
                  onClick={closeActionDialog}
                />
              </div>

              <div className="modal-body">
                <p>
                  User:{" "}
                  <strong>
                    {selectedWithdrawal.user?.fullName || "Unknown User"}
                  </strong>
                </p>

                <p>
                  Amount:{" "}
                  <strong>
                    {formatAmount(selectedWithdrawal.amount)}{" "}
                    {selectedWithdrawal.assetType}
                  </strong>
                </p>

                <p>
                  Current Status:{" "}
                  <strong>{selectedWithdrawal.status}</strong>
                </p>

                <label className="form-label fw-semibold">
                  {action === "reject"
                    ? "Rejection Reason"
                    : "Reason / Admin Note"}
                </label>

                <textarea
                  className="form-control"
                  rows="3"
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

                <small className="text-muted">
                  Maximum 500 characters.
                </small>

                {error && (
                  <div className="alert alert-danger mt-3 mb-0">
                    {error}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-outline-secondary"
                  onClick={closeActionDialog}
                  disabled={processing}
                >
                  Cancel
                </button>

                <button
                  className={`btn ${
                    action === "reject"
                      ? "btn-danger"
                      : "btn-primary"
                  }`}
                  onClick={handleAction}
                  disabled={
                    processing ||
                    (action === "reject" && !reason.trim())
                  }
                >
                  {processing
                    ? "Processing..."
                    : "Confirm"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminWithdrawals;
