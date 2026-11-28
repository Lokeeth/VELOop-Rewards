
import { useCallback, useEffect, useState } from 'react'
import {
  FiArrowUpRight,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiCreditCard,
} from 'react-icons/fi'
import API from '../services/api'
import styles from './WithdrawalOverview.module.css'

function WithdrawalOverview({ rewards, onRewardsUpdated }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [assetType, setAssetType] = useState('VEs')
  const [amount, setAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const fetchWithdrawalSummary = useCallback(async () => {
    try {
      const response = await API.get('/withdrawals/summary')
      setSummary(response.data.withdrawalSummary)
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load withdrawal information.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchWithdrawalSummary()
  }, [fetchWithdrawalSummary])

  const availableBalance = Number(rewards?.[assetType] ?? 0)
  const numericAmount = Number(amount)

  const handleWithdrawal = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!amount || !Number.isFinite(numericAmount) || numericAmount < 0.01) {
      setError('Please enter a valid amount of at least 0.01.')
      return
    }

    if (numericAmount > availableBalance) {
      setError(`Insufficient ${assetType} balance.`)
      return
    }

    try {
      setSubmitting(true)

      await API.post('/withdrawals/request', {
        assetType,
        amount: numericAmount,
      })

      setMessage('Withdrawal request submitted successfully.')
      setAmount('')

      await fetchWithdrawalSummary()

      // Refresh the wallet balance after the backend reserves the amount.
      const profileResponse = await API.get('/profile/me')
      onRewardsUpdated?.(profileResponse.data.rewards)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit your withdrawal request.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const withdrawalData = [
    {
      title: 'Total Requests',
      value: summary?.totalRequests ?? '—',
      icon: <FiArrowUpRight />,
      type: 'total',
    },
    {
      title: 'Pending Requests',
      value: summary?.pendingRequests ?? '—',
      icon: <FiClock />,
      type: 'pending',
    },
    {
      title: 'Approved Requests',
      value: summary?.approvedRequests ?? '—',
      icon: <FiCheckCircle />,
      type: 'approved',
    },
    {
      title: 'Rejected / Failed',
      value:
        summary == null
          ? '—'
          : (summary.rejectedRequests ?? 0) + (summary.failedRequests ?? 0),
      icon: <FiXCircle />,
      type: 'rejected',
    },
  ]

  const totalWithdrawn = summary
    ? `VEs: ${summary.totalWithdrawnByAsset?.VEs ?? 0} | SVEs: ${summary.totalWithdrawnByAsset?.SVEs ?? 0}`
    : '—'

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2>Withdrawal Overview</h2>
          <p>Track your withdrawal requests and history</p>
        </div>
      </div>

      {loading ? (
        <p>Loading withdrawal information...</p>
      ) : error && !summary ? (
        <p role="alert">{error}</p>
      ) : (
        <>
          <div className={styles.statsGrid}>
            {withdrawalData.map((item) => (
              <div className={styles.statCard} key={item.type}>
                <div className={`${styles.icon} ${styles[item.type]}`}>
                  {item.icon}
                </div>

                <div>
                  <p>{item.title}</p>
                  <h3>{item.value}</h3>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.totalWithdrawn}>
            <div className={styles.walletIcon}>
              <FiCreditCard />
            </div>

            <div>
              <p>Total Amount Successfully Withdrawn</p>
              <h3>{totalWithdrawn}</h3>
              <span>Based on completed withdrawal records.</span>
            </div>
          </div>
        </>
      )}

      <div className={styles.requestCard}>
        <h3>Request a Withdrawal</h3>
        <p className={styles.formDescription}>
          Submit a request using your available wallet balance.
        </p>

        {message && (
          <p className={styles.successMessage} role="status">
            {message}
          </p>
        )}

        {error && summary && (
          <p className={styles.errorMessage} role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleWithdrawal}>
          <div className={styles.formGroup}>
            <label htmlFor="withdrawalAsset">Select Reward Asset</label>
            <select
              id="withdrawalAsset"
              value={assetType}
              onChange={(event) => {
                setAssetType(event.target.value)
                setAmount('')
                setError('')
                setMessage('')
              }}
              disabled={submitting}
            >
              <option value="VEs">VEs</option>
              <option value="SVEs">SVEs</option>
            </select>
          </div>

          <div className={styles.balanceInfo}>
            Available {assetType}: <strong>{availableBalance}</strong>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="withdrawalAmount">Withdrawal Amount</label>
            <input
              id="withdrawalAmount"
              type="number"
              min="0.01"
              step="0.01"
              max={availableBalance}
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                setError('')
                setMessage('')
              }}
              placeholder="Enter amount"
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={
              submitting ||
              !rewards ||
              !amount ||
              !Number.isFinite(numericAmount) ||
              numericAmount < 0.01 ||
              numericAmount > availableBalance
            }
          >
            {submitting ? 'Submitting...' : 'Submit Withdrawal Request'}
          </button>
        </form>

        <p className={styles.notice}>
          Your requested amount will be reserved from your available balance
          while the withdrawal request is processed.
        </p>
      </div>
    </section>
  )
}

export default WithdrawalOverview
