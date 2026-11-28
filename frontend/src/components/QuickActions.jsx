
import {
  FiGift,
  FiDownload,
  FiUsers,
  FiAward,
} from 'react-icons/fi'

import styles from './QuickActions.module.css'

function QuickActions() {
  const actions = [
    {
      title: 'View Rewards',
      description: 'Check your reward balances',
      icon: <FiGift />,
      type: 'rewards',
      target: '#rewards',
    },
    {
      title: 'Withdraw Rewards',
      description: 'Manage your withdrawals',
      icon: <FiDownload />,
      type: 'withdraw',
      target: null,
    },
    {
      title: 'Invite Friends',
      description: 'Grow your referral network',
      icon: <FiUsers />,
      type: 'referral',
      target: null,
    },
    {
      title: 'View Achievements',
      description: 'Explore your milestones',
      icon: <FiAward />,
      type: 'achievements',
      target: '#achievements',
    },
  ]

  const handleAction = (action) => {
    if (action.target) {
      document.querySelector(action.target)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <h2>Quick Actions</h2>
        <p>Access your account features quickly</p>
      </div>

      <div className={styles.grid}>
        {actions.map((action) => (
          <button
            key={action.type}
            className={styles.actionCard}
            onClick={() => handleAction(action)}
            disabled={!action.target}
            title={
              !action.target
                ? 'Available when this module is implemented'
                : action.title
            }
          >
            <div className={`${styles.icon} ${styles[action.type]}`}>
              {action.icon}
            </div>

            <div className={styles.details}>
              <h3>{action.title}</h3>
              <p>{action.description}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

export default QuickActions
