
import { useEffect, useState } from "react";
import adminAPI from "../../services/adminAPI";

function AdminLogs() {
  const [activeTab, setActiveTab] = useState("audit");
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
  }, [activeTab, page, search]);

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

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2 className="fw-bold">Activity & Audit Logs</h2>
        <p className="text-muted">
          Review administrative actions and user activities.
        </p>
      </div>

      {/* Tabs */}
      <div className="d-flex gap-2 flex-wrap mb-4">
        <button
          className={`btn ${
            activeTab === "audit"
              ? "btn-primary"
              : "btn-outline-primary"
          }`}
          onClick={() => changeTab("audit")}
        >
          Admin Audit Logs
        </button>

        <button
          className={`btn ${
            activeTab === "activity"
              ? "btn-primary"
              : "btn-outline-primary"
          }`}
          onClick={() => changeTab("activity")}
        >
          User Activity Logs
        </button>
      </div>

      {/* Search */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label">Search Logs</label>
          <input
            type="text"
            className="form-control"
            placeholder="Search actions, descriptions, records..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Logs Table */}
      <div className="card shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="mb-0">
            {activeTab === "audit"
              ? "Admin Audit Records"
              : "User Activity Records"}
          </h5>
        </div>

        <div className="card-body">
          {loading ? (
            <p className="text-muted">Loading logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-muted mb-0">No records found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                {activeTab === "audit" ? (
                  <>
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
                          <td>{getAdminName(log.admin)}</td>
                          <td>
                            <span className="badge bg-primary">
                              {log.action}
                            </span>
                          </td>
                          <td>{log.affectedModel || "-"}</td>
                          <td>{log.reason || "-"}</td>
                          <td>{log.changeSummary || "-"}</td>
                          <td>{formatDate(log.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                ) : (
                  <>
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
                          <td>{getUserName(log.user)}</td>
                          <td>{log.activityType}</td>
                          <td>{log.description}</td>
                          <td>{log.assetType || "-"}</td>
                          <td>{log.amount ?? "-"}</td>
                          <td>
                            <span
                              className={`badge ${
                                log.status === "completed"
                                  ? "bg-success"
                                  : log.status === "failed"
                                  ? "bg-danger"
                                  : "bg-warning text-dark"
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                          <td>{formatDate(log.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <small className="text-muted">
              Total records: {pagination.total ?? 0}
            </small>

            <div className="d-flex gap-2 align-items-center">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span className="small">
                Page {pagination.page ?? page} of{" "}
                {pagination.totalPages ?? 0}
              </span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={
                  loading ||
                  page >= (pagination.totalPages || 1)
                }
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogs;
