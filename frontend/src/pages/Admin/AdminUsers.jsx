
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import adminAPI from "../../services/adminAPI";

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

  // Status update states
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

  // Open status update dialog
  const openStatusDialog = (user, newStatus) => {
    setSelectedUser(user);
    setTargetStatus(newStatus);
    setReason("");
    setError("");
    setSuccess("");
  };

  // Close status update dialog
  const closeStatusDialog = () => {
    if (updating) return;

    setSelectedUser(null);
    setTargetStatus("");
    setReason("");
  };

  // Update user account status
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

      // Refresh the user table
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

  const getStatusBadge = (userStatus) => {
    if (userStatus === "active") return "bg-success";
    if (userStatus === "suspended") return "bg-danger";
    return "bg-secondary";
  };

  return (
    <div className="container-fluid p-4">

      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">User Management</h2>
          <p className="text-muted mb-0">
            View and manage registered VELOop users.
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      {/* Success and Error Messages */}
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

      {error && !selectedUser && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          />
        </div>
      )}

      {/* Search and Filter */}
      <div className="card shadow-sm border-0 p-3 mb-4">
        <div className="row g-3">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email or user ID..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={status}
              onChange={(e) => handleStatus(e.target.value)}
            >
              <option value="">All Account Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card shadow-sm border-0">
        <div className="card-body">

          <div className="d-flex justify-content-between mb-3">
            <h5 className="fw-bold">Registered Users</h5>

            <span className="text-muted">
              Total: {pagination.totalUsers ?? 0}
            </span>
          </div>

          {loading ? (
            <p className="text-center py-4">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="text-center text-muted py-4">
              No users found.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead className="table-light">
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>XP</th>
                    <th>Status</th>
                    <th>Joined Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.userId}</td>

                      <td className="fw-semibold">
                        {user.fullName}
                      </td>

                      <td>{user.email}</td>

                      <td>{user.phone || "—"}</td>

                      <td>{user.currentXP}</td>

                      <td>
                        <span
                          className={`badge ${getStatusBadge(
                            user.accountStatus
                          )}`}
                        >
                          {user.accountStatus}
                        </span>
                      </td>

                      <td>
                        {new Date(
                          user.createdAt
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        <div className="d-flex flex-wrap gap-2">

                          {/* View User Details */}
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() =>
                              navigate(`/admin/users/${user._id}`)
                            }
                          >
                            View Details
                          </button>

                          {user.accountStatus !== "active" && (
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() =>
                                openStatusDialog(user, "active")
                              }
                            >
                              Activate
                            </button>
                          )}

                          {user.accountStatus !== "suspended" && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                openStatusDialog(user, "suspended")
                              }
                            >
                              Suspend
                            </button>
                          )}

                          {user.accountStatus !== "inactive" && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                openStatusDialog(user, "inactive")
                              }
                            >
                              Deactivate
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

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">

            <small className="text-muted">
              Page {pagination.currentPage ?? 1} of{" "}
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

      {/* Status Update Dialog */}
      {selectedUser && (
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
                  Update Account Status
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  disabled={updating}
                  onClick={closeStatusDialog}
                />
              </div>

              <div className="modal-body">

                <p>
                  User: <strong>{selectedUser.fullName}</strong>
                </p>

                <p>
                  Current Status:{" "}
                  <strong>{selectedUser.accountStatus}</strong>
                </p>

                <p>
                  New Status:{" "}
                  <strong>{targetStatus}</strong>
                </p>

                <label className="form-label fw-semibold">
                  Reason for status change
                </label>

                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Enter the reason for this change..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={updating}
                />

                {error && (
                  <div className="alert alert-danger mt-3 mb-0">
                    {error}
                  </div>
                )}

              </div>

              <div className="modal-footer">

                <button
                  className="btn btn-outline-secondary"
                  onClick={closeStatusDialog}
                  disabled={updating}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-primary"
                  onClick={handleUpdateStatus}
                  disabled={updating || !reason.trim()}
                >
                  {updating ? "Updating..." : "Confirm Update"}
                </button>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;
