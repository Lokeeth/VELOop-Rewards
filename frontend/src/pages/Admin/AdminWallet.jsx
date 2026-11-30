
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiSearch,
  FiUser,
  FiCreditCard,
  FiPlusCircle,
  FiMinusCircle,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiHash,
  FiDollarSign
} from "react-icons/fi";

import adminAPI from "../../services/adminAPI";
import styles from "./AdminWallet.module.css";

function AdminWallet() {
  const navigate = useNavigate();

  const adminInfo = JSON.parse(
    sessionStorage.getItem("adminInfo") || "{}"
  );

  const isSuperAdmin = adminInfo.role === "super_admin";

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
    if (!isSuperAdmin) {
      setError("Only Super Admins can access wallet management.");
      setLoadingUsers(false);
      return;
    }

    const fetchUsers = async () => {
      try {
        setLoadingUsers(true);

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
  }, [search, navigate, isSuperAdmin]);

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
        "Unable to load user wallet."
      );
    } finally {
      setLoadingWallet(false);
    }
  };

  const getBalance = () => {
    const balanceKey =
      assetType === "Gems"
        ? "gems"
        : assetType === "Tokens"
        ? "tokens"
        : assetType;

    return Number(wallet?.balances?.[balanceKey] ?? 0);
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

      // Refresh the selected user's latest wallet balance.
      const walletResponse = await adminAPI.get(
  `/admin/users/${selectedUserId}/details`
);
setWallet(walletResponse.data.wallet || null);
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

  const formatAmount = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  if (!isSuperAdmin) {
    return (
      <div className={styles.page}>
        <div className={styles.accessDenied}>
          <FiAlertCircle />
          <h2>Access Denied</h2>
          <p>
            Super Admin privileges are required to access wallet
            management.
          </p>

          <button
            className={styles.backButton}
            onClick={() => navigate("/admin/dashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiCreditCard />
            FINANCIAL MANAGEMENT
          </div>

          <h1>Wallet Management</h1>

          <p>
            Manage user reward balances and wallet transactions.
          </p>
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
      {error && (
        <div className={styles.errorMessage}>
          <FiAlertCircle />
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <FiCheckCircle />
          <span>{success}</span>
          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss success"
          >
            ×
          </button>
        </div>
      )}

      {/* USER SELECTION */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiUser />
          </div>

          <div>
            <h2>Select User</h2>
            <p>
              Search for a registered user to view their wallet.
            </p>
          </div>
        </div>

        <div className={styles.userSelection}>
          <label htmlFor="wallet-user-search">
            Search Users
          </label>

          <div className={styles.searchBox}>
            <FiSearch />
            <input
              id="wallet-user-search"
              type="text"
              placeholder="Search by name, email or user ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedUserId("");
                setWallet(null);
                setAdjustment(null);
              }}
            />
          </div>

          <label htmlFor="wallet-user-select">
            Choose User
          </label>

          {loadingUsers ? (
            <div className={styles.loadingInline}>
              <div className={styles.spinner}></div>
              Loading users...
            </div>
          ) : (
            <select
              id="wallet-user-select"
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

          {!loadingUsers && users.length === 0 && (
            <p className={styles.helperText}>
              No users found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* WALLET BALANCES */}
      {loadingWallet && (
        <section className={styles.section}>
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>Loading wallet information...</p>
          </div>
        </section>
      )}

      {wallet && (
        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>
              <FiCreditCard />
            </div>

            <div>
              <h2>Current Wallet Balances</h2>
              <p>
                Available reward balances for the selected user.
              </p>
            </div>
          </div>

          <div className={styles.balanceGrid}>
            {[
              { label: "VEs", key: "VEs", symbol: "VE" },
              { label: "SVEs", key: "SVEs", symbol: "SVE" },
              { label: "Gems", key: "gems", symbol: "G" },
              { label: "Tokens", key: "tokens", symbol: "T" }
            ].map((item) => (
              <div className={styles.balanceCard} key={item.key}>
                <div className={styles.balanceTop}>
                  <span>{item.label}</span>
                  <span className={styles.balanceSymbol}>
                    {item.symbol}
                  </span>
                </div>

                <strong>
                  {formatAmount(wallet.balances?.[item.key])}
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* WALLET ADJUSTMENT */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <FiDollarSign />
          </div>

          <div>
            <h2>Adjust Wallet Balance</h2>
            <p>
              Credit or debit reward assets with a recorded reason.
            </p>
          </div>
        </div>

        <form onSubmit={handleAdjustment}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="wallet-action">Action</label>
              <select
                id="wallet-action"
                value={action}
                onChange={(e) => setAction(e.target.value)}
              >
                <option value="credit">Credit</option>
                <option value="debit">Debit</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="wallet-asset">Reward Asset</label>
              <select
                id="wallet-asset"
                value={assetType}
                onChange={(e) => setAssetType(e.target.value)}
              >
                <option value="VEs">VEs</option>
                <option value="SVEs">SVEs</option>
                <option value="Gems">Gems</option>
                <option value="Tokens">Tokens</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="wallet-amount">Amount</label>
              <input
                id="wallet-amount"
                type="number"
                min="0.01"
                step="0.01"
                max="1000000000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>

            <div className={styles.formGroupFull}>
              <label htmlFor="wallet-reason">
                Reason for Adjustment
              </label>

              <textarea
                id="wallet-reason"
                rows="4"
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why this wallet adjustment is required..."
              />

              <span className={styles.characterCount}>
                {reason.length}/500 characters
              </span>
            </div>
          </div>

          {wallet && (
            <div className={styles.currentBalance}>
              <FiCreditCard />
              <span>
                Current {assetType} balance:
                <strong>{formatAmount(getBalance())}</strong>
              </span>
            </div>
          )}

          <div className={styles.formActions}>
            <button
              type="submit"
              className={
                action === "credit"
                  ? styles.creditButton
                  : styles.debitButton
              }
              disabled={
                submitting ||
                loadingWallet ||
                !wallet ||
                !selectedUserId
              }
            >
              {submitting ? (
                <>
                  <span className={styles.buttonSpinner}></span>
                  Processing...
                </>
              ) : action === "credit" ? (
                <>
                  <FiPlusCircle />
                  Credit Wallet
                </>
              ) : (
                <>
                  <FiMinusCircle />
                  Debit Wallet
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* ADJUSTMENT RESULT */}
      {adjustment && (
        <section className={styles.resultCard}>
          <div className={styles.resultHeading}>
            <FiCheckCircle />
            <div>
              <h2>Adjustment Result</h2>
              <p>{success || "Wallet adjustment completed."}</p>
            </div>
          </div>

          <div className={styles.resultGrid}>
            <div>
              <span>Transaction ID</span>
              <strong className={styles.breakText}>
                {adjustment.transactionId}
              </strong>
            </div>

            <div>
              <span>Previous Balance</span>
              <strong>
                {formatAmount(adjustment.previousBalance)}
              </strong>
            </div>

            <div>
              <span>New Balance</span>
              <strong>
                {formatAmount(adjustment.newBalance)}
              </strong>
            </div>

            <div>
              <span>Adjustment Amount</span>
              <strong>
                {formatAmount(adjustment.amount)}{" "}
                {adjustment.assetType}
              </strong>
            </div>

            <div>
              <span>Action</span>
              <strong className={styles.resultAction}>
                {adjustment.action}
              </strong>
            </div>
          </div>
        </section>
      )}

      {!wallet && !loadingWallet && (
        <div className={styles.selectPrompt}>
          <FiCreditCard />
          <p>Select a user to view their wallet balances.</p>
        </div>
      )}
    </div>
  );
}

export default AdminWallet;
