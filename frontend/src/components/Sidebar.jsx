
import { useEffect, useState } from 'react';

import {
  FiGrid,
  FiUser,
  FiGift,
  FiAward,
  FiCreditCard,
  FiUsers,
  FiActivity,
  FiSettings,
} from 'react-icons/fi';

import styles from './Sidebar.module.css';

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
  ];

  const [activeItem, setActiveItem] = useState(
    window.location.hash || '#overview'
  );

  useEffect(() => {
    const handleHashChange = () => {
      setActiveItem(window.location.hash || '#overview');
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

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
            aria-current={activeItem === item.link ? 'location' : undefined}
            className={`${styles.menuItem} ${
              activeItem === item.link ? styles.active : ''
            }`}
            onClick={() => setActiveItem(item.link)}
          >
            <span className={styles.icon}>{item.icon}</span>
            <span>{item.name}</span>
          </a>
        ))}
      </nav>

<a
  href="#profile"
  className={styles.sidebarFooter}
  onClick={() => setActiveItem('#profile')}
  aria-label="Go to My Profile"
>
  <div className={styles.userAvatar}>L</div>
  <div>
    <p className={styles.userName}>User Account</p>
    <p className={styles.userRole}>Member</p>
  </div>
</a>
    </aside>
  );
}

export default Sidebar;
