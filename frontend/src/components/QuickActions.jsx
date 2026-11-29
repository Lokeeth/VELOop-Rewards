
import {
  FiGift,
  FiDownload,
  FiUsers,
  FiAward,
} from 'react-icons/fi';

import styles from './QuickActions.module.css';

function QuickActions() {
  const actions = [
    {
      title: 'View Rewards',
      description: 'Check your reward balances',
      icon: <FiGift />,
      type: 'rewards',
      target: 'rewards',
    },
    {
      title: 'Withdraw Rewards',
      description: 'Manage your withdrawals',
      icon: <FiDownload />,
      type: 'withdraw',
      target: 'withdrawals',
    },
    {
      title: 'Invite Friends',
      description: 'Grow your referral network',
      icon: <FiUsers />,
      type: 'referral',
      target: 'referrals',
    },
    {
      title: 'View Achievements',
      description: 'Explore your milestones',
      icon: <FiAward />,
      type: 'achievements',
      target: 'achievements',
    },
  ];

  const handleAction = (action) => {
    const section = document.getElementById(action.target);

    if (section) {
      window.history.replaceState(
        null,
        '',
        `#${action.target}`
      );

      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      window.dispatchEvent(new Event('hashchange'));
    }
  };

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
            type="button"
            className={styles.actionCard}
            onClick={() => handleAction(action)}
            title={action.title}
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
  );
}

export default QuickActions;
