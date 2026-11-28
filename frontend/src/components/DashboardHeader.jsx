
import { FiBell, FiSearch } from 'react-icons/fi'
import styles from './DashboardHeader.module.css'

function DashboardHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <h1>Overview</h1>
        <p>Welcome back! Here's your rewards summary.</p>
      </div>

      <div className={styles.actions}>
        <button className={styles.searchButton} aria-label="Search">
          <FiSearch />
        </button>

        <button
          className={styles.notificationButton}
          aria-label="Notifications"
        >
          <FiBell />
          <span className={styles.notificationDot}></span>
        </button>

        <div className={styles.profile}>
          <div className={styles.avatar}>L</div>
          <div>
            <p className={styles.userName}>User Account</p>
            <p className={styles.userRole}>Member</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
