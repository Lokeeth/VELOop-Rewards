
import { useEffect, useState } from 'react';

import Sidebar from '../../components/Sidebar';
import DashboardHeader from '../../components/DashboardHeader';
import RewardCards from '../../components/RewardCards';
import LevelProgress from '../../components/LevelProgress';
import Achievements from '../../components/Achievements';
import RecentActivity from '../../components/RecentActivity';
import QuickActions from '../../components/QuickActions';
import UserProfileDetails from '../../components/UserProfileDetails';
import AccountSecurity from '../../components/AccountSecurity';
import WithdrawalOverview from '../../components/WithdrawalOverview';
import ReferralSnapshot from '../../components/ReferralSnapshot';
import ProfileHero from '../../components/ProfileHero';

import API from '../../services/api';

function Dashboard({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [rewards, setRewards] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get('/profile/me');

        setProfile(response.data.profile);
        setRewards(response.data.rewards);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your profile. Please login again.'
        );

        if (err.response?.status === 401) {
          onLogout?.();
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [onLogout]);

  const sectionStyle = {
    scrollMarginTop: '24px',
    marginBottom: '24px',
  };

  return (
    <div className="dashboardLayout">
      <Sidebar />

      <main
        className="dashboardMain"
        style={{
          flex: 1,
          minWidth: 0,
          width: 0,
          padding: '32px',
          boxSizing: 'border-box',
        }}
      >
        {/* OVERVIEW */}
        <section id="overview" style={sectionStyle}>
          <DashboardHeader onLogout={onLogout} />

          <div>
            <h2 style={{ color: '#ffffff' }}>
              Your Rewards Dashboard
            </h2>

            <p style={{ color: '#858ba3' }}>
              Track your rewards, achievements and progress.
            </p>
          </div>

          {loading && (
            <p style={{ color: '#ffffff' }}>
              Loading your account...
            </p>
          )}

          {error && (
            <p style={{ color: '#ff7777' }}>
              {error}
            </p>
          )}

          <QuickActions />
        </section>

        {/* MY PROFILE */}
        <section id="profile" style={sectionStyle}>
          {profile && rewards && (
            <div
              style={{
                background: '#20243a',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '24px',
                color: '#ffffff',
              }}
            >
              <h3>Connected Account</h3>

              <p>Name: {profile.fullName}</p>
              <p>Email: {profile.email}</p>
              <p>Member ID: {profile.userId}</p>
              <p>Referral Code: {profile.referralCode}</p>
              <p>Account Status: {profile.accountStatus}</p>
            </div>
          )}

          <UserProfileDetails
            profile={profile}
            onProfileUpdated={setProfile}
          />

          <ProfileHero profile={profile} />
        </section>

        {/* REWARDS */}
        <section id="rewards" style={sectionStyle}>
          {profile && rewards && (
            <div
              style={{
                background: '#20243a',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '24px',
                color: '#ffffff',
              }}
            >
              <h3>Live Wallet Balances</h3>
              <p>VEs: {rewards.VEs}</p>
              <p>SVEs: {rewards.SVEs}</p>
              <p>Gems: {rewards.gems}</p>
              <p>Tokens: {rewards.tokens}</p>
            </div>
          )}

          <RewardCards rewards={rewards} />
          <LevelProgress />
        </section>

        {/* ACHIEVEMENTS */}
        <section id="achievements" style={sectionStyle}>
          <Achievements />
        </section>

        {/* WITHDRAWALS */}
        <section id="withdrawals" style={sectionStyle}>
          <WithdrawalOverview
            rewards={rewards}
            onRewardsUpdated={setRewards}
          />
        </section>

        {/* REFERRALS */}
        <section id="referrals" style={sectionStyle}>
          <ReferralSnapshot
            referralCode={profile?.referralCode}
          />
        </section>

        {/* ACTIVITY */}
        <section id="activity" style={sectionStyle}>
          <RecentActivity />
        </section>

        {/* SETTINGS */}
        <section id="settings" style={sectionStyle}>
          <AccountSecurity />
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
