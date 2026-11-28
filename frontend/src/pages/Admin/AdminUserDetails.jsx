
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import adminAPI from "../../services/adminAPI";

const AdminUserDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminAPI.get(
          `/admin/users/${userId}/details`
        );

        setDetails(response.data);
      } catch (err) {
        console.error("User details error:", err);

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminInfo");
          navigate("/admin/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load user details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId, navigate]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  const getStatusClass = (status) => {
    const classes = {
      active: "bg-success",
      inactive: "bg-secondary",
      suspended: "bg-danger",
      pending: "bg-warning text-dark",
      successful: "bg-success",
      rejected: "bg-danger",
      approved: "bg-primary",
      completed: "bg-success",
      failed: "bg-danger"
    };

    return classes[status?.toLowerCase()] || "bg-secondary";
  };

  if (loading) {
    return (
      <div className="container-fluid py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-3">Loading user details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-4">
        <button
          className="btn btn-outline-secondary mb-3"
          onClick={() => navigate("/admin/users")}
        >
          ← Back to Users
        </button>

        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  if (!details?.user) {
    return (
      <div className="container-fluid py-4">
        <button
          className="btn btn-outline-secondary mb-3"
          onClick={() => navigate("/admin/users")}
        >
          ← Back to Users
        </button>

        <div className="alert alert-warning">
          User details not found.
        </div>
      </div>
    );
  }

  const {
    user,
    wallet,
    progression,
    referrals,
    withdrawals,
    recentActivities
  } = details;

  const currentXP = Number(progression?.currentXP || 0);
  const currentLevel = progression?.currentLevel;
  const nextLevel = progression?.nextLevel;

  const levelStartXP = Number(currentLevel?.requiredXP || 0);
  const nextLevelXP = Number(nextLevel?.requiredXP || 0);

  const progressPercentage = nextLevel
    ? Math.min(
        100,
        Math.max(
          0,
          ((currentXP - levelStartXP) /
            Math.max(nextLevelXP - levelStartXP, 1)) *
            100
        )
      )
    : 100;

  const balances = wallet?.balances || {};
  const reserved = wallet?.reservedBalances || {};
  const referralStats = referrals?.stats || {};

  return (
    <div className="container-fluid py-4">

      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">User Details</h3>
          <p className="text-muted mb-0">
            View complete user account information
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin/users")}
        >
          ← Back to Users
        </button>
      </div>

      {/* Profile Information */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <h4 className="fw-bold mb-1">{user.fullName}</h4>
              <p className="text-muted mb-1">{user.email}</p>
              <p className="text-muted mb-0">
                User ID: {user.userId}
              </p>
            </div>

            <span
              className={`badge ${getStatusClass(
                user.accountStatus
              )} px-3 py-2`}
            >
              {user.accountStatus}
            </span>
          </div>

          <hr />

          <div className="row g-3">
            <div className="col-md-4">
              <small className="text-muted">Phone</small>
              <p className="fw-semibold mb-0">
                {user.phone || "Not provided"}
              </p>
            </div>

            <div className="col-md-4">
              <small className="text-muted">Referral Code</small>
              <p className="fw-semibold mb-0">
                {user.referralCode || "—"}
              </p>
            </div>

            <div className="col-md-4">
              <small className="text-muted">Joined Date</small>
              <p className="fw-semibold mb-0">
                {formatDate(user.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Wallet Balances */}
      <h5 className="fw-bold mb-3">Wallet Overview</h5>

      <div className="row g-3 mb-4">
        {[
          { label: "VE Balance", value: balances.VEs },
          { label: "SVE Balance", value: balances.SVEs },
          { label: "Gems", value: balances.gems },
          { label: "Tokens", value: balances.tokens }
        ].map((item) => (
          <div className="col-6 col-md-3" key={item.label}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <p className="text-muted mb-2">{item.label}</p>
                <h4 className="fw-bold mb-0">
                  {formatAmount(item.value)}
                </h4>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reserved Balances */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <h6 className="fw-bold mb-3">Reserved Balances</h6>

          <div className="row">
            <div className="col-md-6">
              <span className="text-muted">Reserved VEs: </span>
              <strong>{formatAmount(reserved.VEs)}</strong>
            </div>

            <div className="col-md-6">
              <span className="text-muted">Reserved SVEs: </span>
              <strong>{formatAmount(reserved.SVEs)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Level Progress */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Level Progression</h5>

          <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
            <div>
              <small className="text-muted">Current Level</small>
              <h5 className="fw-bold mb-0">
                {currentLevel?.levelName || "Not assigned"}
              </h5>
            </div>

            <div className="text-end">
              <small className="text-muted">Current XP</small>
              <h5 className="fw-bold mb-0">
                {formatAmount(currentXP)} XP
              </h5>
            </div>
          </div>

          <div
            className="progress my-3"
            style={{ height: "12px" }}
          >
            <div
              className="progress-bar"
              role="progressbar"
              style={{ width: `${progressPercentage}%` }}
              aria-valuenow={progressPercentage}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2">
            <small className="text-muted">
              {nextLevel
                ? `Next: ${nextLevel.levelName}`
                : "Highest configured level"}
            </small>

            <small className="text-muted">
              {nextLevel
                ? `${formatAmount(
                    progression?.xpToNextLevel
                  )} XP remaining`
                : "Maximum level reached"}
            </small>
          </div>
        </div>
      </div>

      {/* Referral Overview */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Referral Overview</h5>

          <div className="row g-3 mb-4">
            {[
              { label: "Total", value: referralStats.total },
              { label: "Successful", value: referralStats.successful },
              { label: "Pending", value: referralStats.pending },
              { label: "Rejected", value: referralStats.rejected }
            ].map((item) => (
              <div className="col-6 col-md-3" key={item.label}>
                <div className="bg-light rounded p-3">
                  <small className="text-muted">{item.label}</small>
                  <h4 className="fw-bold mb-0">
                    {formatAmount(item.value)}
                  </h4>
                </div>
              </div>
            ))}
          </div>

          <h6 className="fw-bold">Referred By</h6>

          {referrals?.referredBy ? (
            <div className="bg-light rounded p-3">
              <p className="mb-1">
                <strong>
                  {referrals.referredBy.referrer?.fullName || "—"}
                </strong>
              </p>
              <small className="text-muted">
                Referral Code: {referrals.referredBy.referralCodeUsed}
              </small>
              <div className="mt-2">
                <span
                  className={`badge ${getStatusClass(
                    referrals.referredBy.status
                  )}`}
                >
                  {referrals.referredBy.status}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-muted mb-0">
              No referral information available.
            </p>
          )}

          <hr />

          <h6 className="fw-bold">Referrals Made</h6>

          {referrals?.made?.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Referred User</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.made.map((referral) => (
                    <tr key={referral._id}>
                      <td>
                        {referral.referredUser?.fullName || "—"}
                      </td>
                      <td>
                        {referral.referredUser?.email || "—"}
                      </td>
                      <td>
                        <span
                          className={`badge ${getStatusClass(
                            referral.status
                          )}`}
                        >
                          {referral.status}
                        </span>
                      </td>
                      <td>{formatDate(referral.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">
              No referrals made by this user.
            </p>
          )}
        </div>
      </div>

      {/* Withdrawal History */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Withdrawal History</h5>

          {withdrawals?.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Requested Date</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map((withdrawal) => (
                    <tr key={withdrawal._id}>
                      <td>{withdrawal.assetType}</td>
                      <td>{formatAmount(withdrawal.amount)}</td>
                      <td>
                        <span
                          className={`badge ${getStatusClass(
                            withdrawal.status
                          )}`}
                        >
                          {withdrawal.status}
                        </span>
                      </td>
                      <td>{formatDate(withdrawal.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">
              No withdrawal records available.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Recent Activity</h5>

          {recentActivities?.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.map((activity) => (
                    <tr key={activity._id}>
                      <td>{activity.description}</td>
                      <td>{activity.activityType}</td>
                      <td>
                        {activity.amount != null
                          ? `${formatAmount(activity.amount)} ${
                              activity.assetType || ""
                            }`
                          : "—"}
                      </td>
                      <td>
                        <span
                          className={`badge ${getStatusClass(
                            activity.status
                          )}`}
                        >
                          {activity.status}
                        </span>
                      </td>
                      <td>{formatDate(activity.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">
              No recent activities available.
            </p>
          )}
        </div>
      </div>

    </div>
  );
};

export default AdminUserDetails;
