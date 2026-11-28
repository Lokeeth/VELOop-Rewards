
import { useEffect, useState } from 'react'
import { FiTrendingUp } from 'react-icons/fi'
import API from '../services/api'
import styles from './LevelProgress.module.css'

function LevelProgress() {
  const [levelData, setLevelData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchLevelProgress = async () => {
      try {
        const response = await API.get('/levels/progress')
        setLevelData(response.data.levelProgress)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load level progress.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchLevelProgress()
  }, [])

  if (loading) {
    return <section className={styles.section}>Loading level progress...</section>
  }

  if (error || !levelData) {
    return (
      <section className={styles.section}>
        <p role="alert">{error || 'Level information unavailable.'}</p>
      </section>
    )
  }

  const {
    currentLevel,
    currentLevelName,
    currentXP,
    nextLevel,
    nextLevelName,
    nextLevelXP,
    remainingXP,
    progressPercentage
  } = levelData

  return (
    <section className={styles.section}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div>
            <p className={styles.label}>LEVEL PROGRESSION</p>
            <h2>Level {currentLevel} - {currentLevelName}</h2>
          </div>

          <div className={styles.levelIcon}>
            <FiTrendingUp />
          </div>
        </div>

        <div className={styles.xpDetails}>
          <span>{currentXP.toLocaleString()} XP</span>
          <span>
            {nextLevelXP !== null
              ? `${nextLevelXP.toLocaleString()} XP`
              : 'Maximum level'}
          </span>
        </div>

        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-valuenow={progressPercentage}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Level progress"
        >
          <div
            className={styles.progressFill}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <p className={styles.remaining}>
          {nextLevel !== null
            ? `${remainingXP.toLocaleString()} XP remaining to reach Level ${nextLevel} - ${nextLevelName}`
            : 'You have reached the highest configured level.'}
        </p>
      </div>
    </section>
  )
}

export default LevelProgress
