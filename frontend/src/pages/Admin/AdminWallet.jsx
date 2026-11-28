
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import adminAPI from "../../services/adminAPI";

function AdminWallet() {
  const navigate = useNavigate();

  const adminInfo = JSON.parse(
    sessionStorage.getItem("adminInfo") || "{}"
  );

  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [wallet, setWallet] = useState(null);

  const [search, setSearch] = useState("");
  const [assetType, setAssetType] = useState("VEs");
  const [action, setAction] = useState("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [adjustment, setAdjustment] = useState(null);

  useEffect(() => {
    if (adminInfo.role !== "super_admin") {
      setError("Only Super Admins can access wallet management.");
      setLoadingUsers(false);
      return;
    }

    const fetchUsers = async () => {
      try {
        const response = await adminAPI.get("/admin/users", {
          params: {
            search: search.trim() || undefined,
            limit: 100,
            page: 1
          }
        });

        setUsers(response.data.users || []);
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
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [search, navigate]);

  const handleUserSelection = async (userId) => {
    setSelectedUserId(userId);
    setWallet(null);
    setAdjustment(null);
    setSuccess("");
    setError("");

    if (!userId) return;

    try {
      setLoadingWallet(true);

      const response = await adminAPI.get(
        `/admin/users/${userId}/details`
      );

      setWallet(response.data.wallet || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load user wallet."
      );
    } finally {
      setLoadingWallet(false);
    }
  };

  const getBalance = () => {
    return Number(wallet?.balances?.[
      assetType === "Gems"
        ? "gems"
        : assetType === "Tokens"
        ? "tokens"
        : assetType
    ] ?? 0);
  };

  const handleAdjustment = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setAdjustment(null);

    const numericAmount = Number(amount);

    if (!selectedUserId) {
      setError("Please select a user.");
      return;
    }

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setError("Please enter a valid positive amount.");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason for this adjustment.");
      return;
    }

    if (action === "debit" && numericAmount > getBalance()) {
      setError("Insufficient available wallet balance.");
      return;
    }

    const confirmed = window.confirm(
      `Confirm ${action} of ${numericAmount} ${assetType}?`
    );

    if (!confirmed) return;

    try {
      setSubmitting(true);

      const response = await adminAPI.post(
        "/admin/wallet/adjust",
        {
          userId: selectedUserId,
          assetType,
          action,
          amount: numericAmount,
          reason: reason.trim()
        }
      );

      setAdjustment(response.data.adjustment);
      setSuccess(response.data.message);
      setAmount("");
      setReason("");

      // Fetch the latest wallet balance.
      await handleUserSelection(selectedUserId);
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
        "Unable to adjust wallet."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (adminInfo.role !== "super_admin") {
    return (
      <div className="container p-4">
        <div className="alert alert-danger">
          Access denied. Super Admin privileges are required.
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Wallet Management</h2>
          <p className="text-muted mb-0">
            Manage user reward balances and wallet transactions.
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {/* User Selection */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Select User</h5>

          <input
            type="text"
            className="form-control mb-3"
            placeholder="Search users by name, email or user ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedUserId("");
              setWallet(null);
            }}
          />

          {loadingUsers ? (
            <p>Loading users...</p>
          ) : (
            <select
              className="form-select"
              value={selectedUserId}
              onChange={(e) =>
                handleUserSelection(e.target.value)
              }
            >
              <option value="">Select a user</option>

              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.fullName} - {user.email} ({user.userId})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Wallet Balances */}
      {loadingWallet && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            Loading wallet information...
          </div>
        </div>
      )}

      {wallet && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h5 className="fw-bold mb-3">Current Wallet Balances</h5>

            <div className="row g-3">
              {[
                { label: "VEs", key: "VEs" },
                { label: "SVEs", key: "SVEs" },
                { label: "Gems", key: "gems" },
                { label: "Tokens", key: "tokens" }
              ].map((item) => (
                <div className="col-md-3" key={item.key}>
                  <div className="bg-light rounded p-3">
                    <p className="text-muted mb-1">
                      {item.label}
                    </p>
                    <h3 className="fw-bold mb-0">
                      {wallet.balances?.[item.key] ?? 0}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Adjustment Form */}
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <h5 className="fw-bold mb-3">Adjust Wallet Balance</h5>

          <form onSubmit={handleAdjustment}>
            <div className="row g-3">

              <div className="col-md-4">
                <label className="form-label fw-semibold">
                  Action
                </label>

                <select
                  className="form-select"
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                >
                  <option value="credit">Credit</option>
                  <option value="debit">Debit</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">
                  Reward Asset
                </label>

                <select
                  className="form-select"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                >
                  <option value="VEs">VEs</option>
                  <option value="SVEs">SVEs</option>
                  <option value="Gems">Gems</option>
                  <option value="Tokens">Tokens</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">
                  Amount
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="0.01"
                  step="0.01"
                  max="1000000000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Reason for Adjustment
                </label>

                <textarea
                  className="form-control"
                  rows="3"
                  maxLength="500"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why this wallet adjustment is required..."
                />
              </div>

              {wallet && (
                <div className="col-12">
                  <p className="text-muted mb-0">
                    Current {assetType} balance:{" "}
                    <strong>{getBalance()}</strong>
                  </p>
                </div>
              )}

              <div className="col-12">
                <button
                  type="submit"
                  className={`btn ${
                    action === "credit"
                      ? "btn-success"
                      : "btn-danger"
                  }`}
                  disabled={
                    submitting ||
                    loadingWallet ||
                    !wallet ||
                    !selectedUserId
                  }
                >
                  {submitting
                    ? "Processing..."
                    : `${action === "credit" ? "Credit" : "Debit"} Wallet`}
                </button>
              </div>

            </div>
          </form>
        </div>
      </div>

      {/* Adjustment Result */}
      {adjustment && (
        <div className="card shadow-sm border-0 mt-4">
          <div className="card-body">
            <h5 className="fw-bold">Adjustment Result</h5>

            <p>
              Transaction ID: {adjustment.transactionId}
            </p>

            <p>
              Previous Balance: {adjustment.previousBalance}
            </p>

            <p>
              New Balance: {adjustment.newBalance}
            </p>

            <p>
              Amount: {adjustment.amount} {adjustment.assetType}
            </p>

            <p>
              Action: {adjustment.action}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminWallet;
