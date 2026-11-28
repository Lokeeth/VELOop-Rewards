
import { useEffect, useState } from "react";
import adminAPI from "../../services/adminAPI";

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
    fetchReferrals();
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

      setMessage(response.data.message);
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
        return "bg-success";
      case "rejected":
        return "bg-danger";
      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Referral Management</h2>
          <p className="text-muted">
            View and manage user referrals.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {/* Search and filter */}
      <div className="card shadow-sm p-3 mb-4">
        <form
          onSubmit={handleSearch}
          className="row g-3 align-items-end"
        >
          <div className="col-md-6">
            <label className="form-label">Search referrals</label>
            <input
              type="text"
              className="form-control"
              placeholder="Name, email or referral code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Filter by status</label>
            <select
              className="form-select"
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

          <div className="col-md-3">
            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={loading}
            >
              Search
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setSearch("");
                setStatus("");
                setPage(1);
              }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Referral table */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between mb-3">
            <h5>Referral Records</h5>
            <span className="text-muted">
              Total: {pagination.total || 0}
            </span>
          </div>

          {loading ? (
            <p className="text-center py-4">
              Loading referrals...
            </p>
          ) : referrals.length === 0 ? (
            <p className="text-center text-muted py-4">
              No referral records found.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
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
                        <strong>
                          {referral.referrer?.fullName || "Unknown"}
                        </strong>
                        <div className="small text-muted">
                          {referral.referrer?.email}
                        </div>
                      </td>

                      <td>
                        <strong>
                          {referral.referredUser?.fullName || "Unknown"}
                        </strong>
                        <div className="small text-muted">
                          {referral.referredUser?.email}
                        </div>
                      </td>

                      <td>{referral.referralCodeUsed}</td>

                      <td>
                        <span className={`badge ${getStatusClass(referral.status)}`}>
                          {referral.status}
                        </span>
                      </td>

                      <td>
                        {new Date(referral.createdAt).toLocaleDateString()}
                      </td>

                      <td>
                        {referral.status === "pending" ? (
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() =>
                                updateStatus(referral._id, "successful")
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() =>
                                updateStatus(referral._id, "rejected")
                              }
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted small">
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

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <button
              className="btn btn-outline-primary btn-sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {pagination.page || 1} of {pagination.totalPages || 1}
            </span>

            <button
              className="btn btn-outline-primary btn-sm"
              disabled={
                page >= (pagination.totalPages || 1) || loading
              }
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminReferrals;
