
import { useEffect, useState } from 'react'

import {
  FiCheckCircle,
  FiGift,
  FiUsers,
  FiUser,
  FiArrowDownCircle,
  FiZap,
  FiAward,
  FiActivity,
} from 'react-icons/fi'

import API from '../services/api'
import styles from './RecentActivity.module.css'

function RecentActivity() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await API.get('/activities/me')
        setActivities(response.data.activities || [])
      } catch (err) {
        console.error('Failed to fetch activities:', err)
        setError(
          err.response?.data?.message ||
          'Unable to load recent activities.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [])

  const getActivityIcon = (type) => {
    switch (type) {
      case 'reward_credit':
      case 'referral_reward':
        return <FiGift />

      case 'xp_credit':
        return <FiZap />

      case 'withdrawal_request':
      case 'withdrawal_completed':
        return <FiArrowDownCircle />

      case 'profile_updated':
        return <FiUser />

      case 'achievement_unlocked':
        return <FiAward />

      default:
        return <FiActivity />
    }
  }

  const getActivityStyle = (type) => {
    if (type.includes('withdrawal')) return 'withdrawal'
    if (type.includes('referral')) return 'referral'
    if (type.includes('profile')) return 'profile'
    if (type.includes('reward') || type.includes('xp')) return 'success'

    return 'success'
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2>Recent Activity</h2>
          <p>Your latest account activities</p>
        </div>
      </div>

      {loading ? (
        <p>Loading recent activities...</p>
      ) : error ? (
        <p>{error}</p>
      ) : activities.length === 0 ? (
        <p>No activities yet. Your account activities will appear here.</p>
      ) : (
        <div className={styles.activityList}>
          {activities.map((activity) => (
            <div className={styles.activityItem} key={activity.id}>
              <div
                className={`${styles.activityIcon} ${
                  styles[getActivityStyle(activity.type)]
                }`}
              >
                {getActivityIcon(activity.type)}
              </div>

              <div className={styles.activityDetails}>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
                <span>{formatDate(activity.date)}</span>
              </div>

              {activity.reward && (
                <strong className={styles.reward}>
                  {activity.reward}
                </strong>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default RecentActivity
