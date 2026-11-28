
import React, { useEffect, useState } from "react";
import { FiUser, FiShield, FiTrendingUp } from "react-icons/fi";
import styles from "./ProfileHero.module.css";
import API from "../services/api";

function ProfileHero({ profile }) {
  const [levelData, setLevelData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLevelProgress = async () => {
      try {
        const response = await API.get("/levels/progress");
        setLevelData(response.data.levelProgress);
      } catch (err) {
        setError("Level information is currently unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchLevelProgress();
  }, []);

  const name = profile?.fullName || "User";
  const initials = name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const currentXP = levelData?.currentXP ?? 0;
  const nextLevelXP = levelData?.nextLevelXP;
  const progress = levelData?.progressPercentage ?? 0;

  return (
    <section className={styles.profileHero}>
      <div className={styles.profileInfo}>
        <div className={styles.avatar}>
          <span>{initials || <FiUser />}</span>
        </div>

        <div className={styles.userDetails}>
          <p className={styles.welcomeText}>WELCOME BACK</p>
          <h2>{name}</h2>

          <p className={styles.memberId}>
            Member ID: {profile?.userId || "Not available"}
          </p>

          <div className={styles.status}>
            <FiShield />
            <span>
              {profile?.accountStatus || "Status unavailable"}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.levelCard}>
        <div className={styles.levelHeader}>
          <div className={styles.levelIcon}>
            <FiTrendingUp />
          </div>

          <div>
            <p>YOUR CURRENT LEVEL</p>
            <h3>
              {loading
                ? "Loading..."
                : levelData
                  ? `Level ${levelData.currentLevel}`
                  : "Level —"}
            </h3>
          </div>
        </div>

        <p className={styles.levelName}>
          {levelData?.currentLevelName || "Level information pending"}
        </p>

        <div className={styles.xpDetails}>
          <span>{currentXP.toLocaleString()} XP</span>

          <span>
            {nextLevelXP !== null && nextLevelXP !== undefined
              ? `${nextLevelXP.toLocaleString()} XP`
              : "Maximum Level"}
          </span>
        </div>

        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className={styles.progressMessage}>
          {loading
            ? "Loading XP progress..."
            : error
              ? error
              : levelData?.nextLevel
                ? `${levelData.remainingXP.toLocaleString()} XP remaining to reach Level ${levelData.nextLevel} - ${levelData.nextLevelName}`
                : "You have reached the highest configured level!"}
        </p>
      </div>
    </section>
  );
}

export default ProfileHero;
