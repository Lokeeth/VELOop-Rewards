
import { useState } from 'react';
import {
  FiBell,
  FiSearch,
  FiChevronDown,
  FiSettings,
  FiLogOut
} from 'react-icons/fi';
import styles from './DashboardHeader.module.css';

function DashboardHeader({ onLogout }) {
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchText, setSearchText] = useState('');

  const sections = [
    'Overview',
    'My Profile',
    'Rewards',
    'Achievements',
    'Withdrawals',
    'Referrals',
    'Activity',
    'Settings'
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    const match = sections.find(section =>
      section.toLowerCase().includes(searchText.trim().toLowerCase())
    );

    if (match && searchText.trim()) {
      const id = match.toLowerCase().replace('my profile', 'profile');
      document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth'
      });

      window.history.replaceState(null, '', `#${id}`);
      setShowSearch(false);
      setSearchText('');
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <h1>Overview</h1>
        <p>Welcome back! Here's your rewards summary.</p>
      </div>

      <div className={styles.actions}>
        <div className={styles.dropdownWrapper}>
          <button
            className={styles.searchButton}
            aria-label="Search"
            onClick={() => {
              setShowSearch(!showSearch);
              setShowNotifications(false);
              setShowProfile(false);
            }}
          >
            <FiSearch />
          </button>

          {showSearch && (
            <form className={styles.popup} onSubmit={handleSearch}>
              <input
                autoFocus
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search dashboard sections..."
              />
              <button type="submit">Go</button>
            </form>
          )}
        </div>

        <div className={styles.dropdownWrapper}>
          <button
            className={styles.notificationButton}
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowSearch(false);
              setShowProfile(false);
            }}
          >
            <FiBell />
            <span className={styles.notificationDot}></span>
          </button>

          {showNotifications && (
            <div className={styles.popup}>
              <strong>Notifications</strong>
              <p>No new notifications available.</p>
            </div>
          )}
        </div>

        <div className={styles.dropdownWrapper}>
          <button
            className={styles.profile}
            onClick={() => {
              setShowProfile(!showProfile);
              setShowSearch(false);
              setShowNotifications(false);
            }}
          >
            <div className={styles.avatar}>L</div>
            <div>
              <p className={styles.userName}>User Account</p>
              <p className={styles.userRole}>Member</p>
            </div>
            <FiChevronDown />
          </button>

          {showProfile && (
            <div className={styles.popup}>
              <button
                onClick={() => {
                  document.getElementById('settings')?.scrollIntoView({
                    behavior: 'smooth'
                  });
                  window.history.replaceState(null, '', '#settings');
                  setShowProfile(false);
                }}
              >
                <FiSettings /> Account Settings
              </button>

              <button onClick={onLogout}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onLogout}
          style={{
            backgroundColor: '#dc3545',
            color: '#ffffff',
            border: 'none',
            padding: '11px 18px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;
