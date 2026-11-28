
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import adminAPI from "../../services/adminAPI";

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

  const StatCard = ({ title, value, description }) => (
    <div className="col-md-4 col-lg-3 mb-3">
      <div className="card shadow-sm p-3 h-100">
        <h6 className="text-muted">{title}</h6>
        <h2 className="fw-bold mb-1">
          {loading ? "..." : value ?? 0}
        </h2>
        <small className="text-muted">{description}</small>
      </div>
    </div>
  );

  return (
    <div className="container-fluid p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>VELOop Admin Dashboard</h2>
          <p className="text-muted mb-0">
            Welcome, {adminInfo.fullName || "Admin"}
          </p>
        </div>

        <button className="btn btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Admin Information */}
      <div className="card shadow-sm p-4 mb-4">
        <h5>Admin Information</h5>

        <p className="mb-1">
          <strong>Name:</strong> {adminInfo.fullName || "-"}
        </p>

        <p className="mb-1">
          <strong>Email:</strong> {adminInfo.email || "-"}
        </p>

        <p className="mb-0">
          <strong>Role:</strong> {adminInfo.role || "-"}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Dashboard Statistics */}
      <h4 className="mb-3">Dashboard Statistics</h4>

      {loading && (
        <p className="text-muted">Loading dashboard statistics...</p>
      )}

      <div className="row">
        <StatCard
          title="Total Users"
          value={stats?.users?.total}
          description="All registered users"
        />

        <StatCard
          title="Active Users"
          value={stats?.users?.active}
          description="Currently active accounts"
        />

        <StatCard
          title="Suspended Users"
          value={stats?.users?.suspended}
          description="Suspended accounts"
        />

        <StatCard
          title="Total Referrals"
          value={stats?.referrals?.total}
          description="All referral records"
        />

        <StatCard
          title="Pending Referrals"
          value={stats?.referrals?.pending}
          description="Awaiting review"
        />

        <StatCard
          title="Successful Referrals"
          value={stats?.referrals?.successful}
          description="Qualified referrals"
        />

        <StatCard
          title="Rejected Referrals"
          value={stats?.referrals?.rejected}
          description="Rejected referral records"
        />

        <StatCard
          title="Pending Withdrawals"
          value={stats?.withdrawals?.pending}
          description="Awaiting admin review"
        />

        <StatCard
          title="Approved Withdrawals"
          value={stats?.withdrawals?.approved}
          description="Approved requests"
        />

        <StatCard
          title="Completed Withdrawals"
          value={stats?.withdrawals?.completed}
          description="Completed requests"
        />
      </div>

      {/* Management */}
      <h4 className="mb-3 mt-3">Management</h4>

      <div className="row">
        {/* User Management */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>User Management</h5>
            <p className="text-muted">
              View, search and manage registered users.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/users")}
            >
              Manage Users
            </button>
          </div>
        </div>

        {/* Referral Management */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>Referral Management</h5>
            <p className="text-muted">
              View, search and manage user referrals.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/referrals")}
            >
              Manage Referrals
            </button>
          </div>
        </div>

        {/* Withdrawal Management */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>Withdrawal Management</h5>
            <p className="text-muted">
              Review, approve, reject and complete withdrawal requests.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/withdrawals")}
            >
              Manage Withdrawals
            </button>
          </div>
        </div>

        {/* Wallet Management */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>Wallet Management</h5>
            <p className="text-muted">
              Credit or debit user reward balances with audit tracking.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/wallet")}
            >
              Manage Wallet
            </button>
          </div>
        </div>

        {/* Level Configuration */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>Level Configuration</h5>
            <p className="text-muted">
              Create, edit, activate and deactivate user levels and XP requirements.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/levels")}
            >
              Manage Levels
            </button>
          </div>
        </div>

        {/* Achievement Management */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>Achievement Management</h5>
            <p className="text-muted">
              Create, edit, activate and deactivate user achievements.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/achievements")}
            >
              Manage Achievements
            </button>
          </div>
        </div>

        {/* Activity & Audit Logs */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h5>Activity & Audit Logs</h5>
            <p className="text-muted">
              Monitor admin actions, user activities and audit records.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/logs")}
            >
              View Logs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
