
import { useEffect, useState } from 'react'

import {
  FiAward,
  FiTarget,
  FiStar,
} from 'react-icons/fi'

import API from '../services/api'
import styles from './Achievements.module.css'

function Achievements() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const response = await API.get('/achievements/me')
        setAchievements(response.data.achievements || [])
      } catch (err) {
        console.error('Failed to fetch achievements:', err)
        setError(
          err.response?.data?.message ||
          'Unable to load achievements. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAchievements()
  }, [])

  const getIcon = (name) => {
    if (name.toLowerCase().includes('community')) {
      return <FiTarget />
    }

    if (name.toLowerCase().includes('top')) {
      return <FiStar />
    }

    return <FiAward />
  }

  const currentAchievement = achievements.find(
    (achievement) => achievement.status === 'Earned'
  )

  const nextAchievement = achievements.find(
    (achievement) => achievement.status === 'In Progress'
  )

  const filteredAchievements =
    activeFilter === 'All'
      ? achievements
      : achievements.filter(
          (achievement) => achievement.status === activeFilter
        )

  if (loading) {
    return (
      <section id="achievements" className={styles.section}>
        <h2>Achievements</h2>
        <p>Loading your achievements...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section id="achievements" className={styles.section}>
        <h2>Achievements</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </section>
    )
  }

  return (
    <section id="achievements" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2>Achievements</h2>
          <p>Your milestones and accomplishments</p>
        </div>
      </div>

      {currentAchievement && (
        <div className={styles.currentAchievement}>
          <div className={styles.currentIcon}>
            {getIcon(currentAchievement.name)}
          </div>

          <div>
            <span className={styles.currentLabel}>
              CURRENT ACHIEVEMENT
            </span>

            <h3>{currentAchievement.name}</h3>
            <p>{currentAchievement.description}</p>

            <span className={styles.unlocked}>
              ✓ Unlocked
            </span>
          </div>
        </div>
      )}

      {nextAchievement && (
        <div className={styles.nextAchievement}>
          <div className={styles.nextHeader}>
            <div className={styles.nextIcon}>
              {getIcon(nextAchievement.name)}
            </div>

            <div>
              <span className={styles.nextLabel}>
                NEXT ACHIEVEMENT
              </span>

              <h3>{nextAchievement.name}</h3>
              <p>{nextAchievement.description}</p>
            </div>
          </div>

          <div className={styles.nextProgressInfo}>
            <span>Progress towards unlocking</span>
            <strong>{nextAchievement.progress}%</strong>
          </div>

          <div className={styles.nextProgressTrack}>
            <div
              className={styles.nextProgressFill}
              style={{
                width: `${Math.min(nextAchievement.progress, 100)}%`,
              }}
            />
          </div>

          <p className={styles.remainingText}>
            {nextAchievement.requirement}
          </p>
        </div>
      )}

      <div className={styles.filters}>
        {['All', 'Earned', 'In Progress', 'Locked'].map((filter) => (
          <button
            key={filter}
            className={`${styles.filterButton} ${
              activeFilter === filter ? styles.activeFilter : ''
            }`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {filteredAchievements.length === 0 ? (
          <p>No achievements found in this category.</p>
        ) : (
          filteredAchievements.map((achievement) => (
            <div className={styles.card} key={achievement.id}>
              <div className={styles.icon}>
                {getIcon(achievement.name)}
              </div>

              <h3>{achievement.name}</h3>
              <p>{achievement.description}</p>

              <span
                className={`${styles.status} ${
                  achievement.status === 'Earned'
                    ? styles.earned
                    : achievement.status === 'In Progress'
                      ? styles.inProgress
                      : styles.locked
                }`}
              >
                {achievement.status}
              </span>

              <div className={styles.progressSection}>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${Math.min(achievement.progress, 100)}%`,
                    }}
                  />
                </div>

                <span className={styles.requirement}>
                  {achievement.requirement}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

export default Achievements
