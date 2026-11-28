import {
  FiGrid,
  FiUser,
  FiGift,
  FiAward,
  FiCreditCard,
  FiUsers,
  FiActivity,
  FiSettings,
} from 'react-icons/fi'

import styles from './Sidebar.module.css'

function Sidebar() {
  const menuItems = [
    { name: 'Overview', icon: <FiGrid />, link: '#overview' },
    { name: 'My Profile', icon: <FiUser />, link: '#profile' },
    { name: 'Rewards', icon: <FiGift />, link: '#rewards' },
    { name: 'Achievements', icon: <FiAward />, link: '#achievements' },
    { name: 'Withdrawals', icon: <FiCreditCard />, link: '#withdrawals' },
    { name: 'Referrals', icon: <FiUsers />, link: '#referrals' },
    { name: 'Activity', icon: <FiActivity />, link: '#activity' },
    { name: 'Settings', icon: <FiSettings />, link: '#settings' },
  ]

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        VELO<span>op</span>
      </div>

      <p className={styles.menuTitle}>MENU</p>

      <nav className={styles.navigation}>
        {menuItems.map((item) => (
          <a
            key={item.name}
            href={item.link}
            className={`${styles.menuItem} ${
              item.name === 'Overview' ? styles.active : ''
            }`}
          >
            <span className={styles.icon}>{item.icon}</span>
            <span>{item.name}</span>
          </a>
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        <div className={styles.userAvatar}>L</div>
        <div>
          <p className={styles.userName}>User Account</p>
          <p className={styles.userRole}>Member</p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar