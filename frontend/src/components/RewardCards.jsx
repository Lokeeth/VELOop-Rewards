
import { useEffect, useState } from 'react'

import {
  FiDollarSign,
  FiCreditCard,
  FiAward,
  FiGift,
  FiZap,
} from 'react-icons/fi'

import API from '../services/api'
import styles from './RewardCards.module.css'

function RewardCards({ rewards }) {
  const [totalXP, setTotalXP] = useState(null)

  useEffect(() => {
    const fetchXP = async () => {
      try {
        const response = await API.get('/levels/progress')
        setTotalXP(response.data.levelProgress.currentXP)
      } catch (error) {
        console.error('Failed to fetch XP:', error)
      }
    }

    fetchXP()
  }, [])

  const rewardCards = [
    {
      name: 'VE Balance',
      value: rewards ? rewards.VEs : '--',
      icon: <FiDollarSign />,
    },
    {
      name: 'SVE Balance',
      value: rewards ? rewards.SVEs : '--',
      icon: <FiCreditCard />,
    },
    {
      name: 'Gems',
      value: rewards ? rewards.gems : '--',
      icon: <FiAward />,
    },
    {
      name: 'Tokens',
      value: rewards ? rewards.tokens : '--',
      icon: <FiGift />,
    },
    {
      name: 'Total XP',
      value: totalXP !== null ? totalXP.toLocaleString() : '--',
      icon: <FiZap />,
    },
  ]

  return (
    <section id="rewards" className={styles.section}>
      <h2 className={styles.title}>Rewards Overview</h2>

      <div className={styles.grid}>
        {rewardCards.map((reward) => (
          <div className={styles.card} key={reward.name}>
            <div className={styles.cardTop}>
              <span>{reward.name}</span>
              <span className={styles.icon}>{reward.icon}</span>
            </div>

            <h3 className={styles.value}>{reward.value}</h3>
          </div>
        ))}
      </div>
    </section>
  )
}

export default RewardCards
