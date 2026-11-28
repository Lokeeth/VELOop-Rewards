
import { useEffect, useState } from "react";
import { FiCopy, FiUsers } from "react-icons/fi";
import API from "../services/api";
import styles from "./ReferralSnapshot.module.css";

function ReferralSnapshot({ referralCode }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchReferralStats = async () => {
      try {
        const response = await API.get("/referrals/me");
        setStats(response.data.referralStats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load referral statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReferralStats();
  }, []);

  const handleCopy = async () => {
    if (!referralCode) return;

    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy referral code.");
    }
  };

  const referralCards = [
    {
      label: "Total Referrals",
      value: stats?.totalReferrals ?? "--"
    },
    {
      label: "Successful",
      value: stats?.successfulReferrals ?? "--"
    },
    {
      label: "Pending",
      value: stats?.pendingReferrals ?? "--"
    }
  ];

  return (
    <section className={styles.referralSection}>
      <div className={styles.sectionHeader}>
        <h2>Referral Overview</h2>
        <FiUsers />
      </div>

      <div className={styles.referralCodeBox}>
        <div>
          <p>Your Referral Code</p>
          <h3>{referralCode || "Loading..."}</h3>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!referralCode}
        >
          <FiCopy />
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {loading ? (
        <p>Loading referral statistics...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <div className={styles.referralStats}>
          {referralCards.map((card) => (
            <div key={card.label} className={styles.statCard}>
              <p>{card.label}</p>
              <h3>{card.value}</h3>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className={styles.referralRewards}>
          <h3>Referral Rewards</h3>
          <p>VEs: {stats.totalReferralRewardsByAsset.VEs}</p>
          <p>SVEs: {stats.totalReferralRewardsByAsset.SVEs}</p>
          <p>Gems: {stats.totalReferralRewardsByAsset.Gems}</p>
          <p>Tokens: {stats.totalReferralRewardsByAsset.Tokens}</p>
        </div>
      )}
    </section>
  );
}

export default ReferralSnapshot;
