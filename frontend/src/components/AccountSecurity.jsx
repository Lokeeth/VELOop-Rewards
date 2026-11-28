
import { useState } from 'react'

import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield,
} from 'react-icons/fi'

import API from '../services/api'
import styles from './AccountSecurity.module.css'

function AccountSecurity() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))

    setMessage('')
  }

  const togglePassword = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (formData.newPassword.length < 8) {
      setMessage('New password must contain at least 8 characters.')
      setMessageType('error')
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage('New password and confirmation do not match.')
      setMessageType('error')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const response = await API.patch('/auth/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })

      setMessage(response.data.message)
      setMessageType('success')

      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      // Clear the old session after successful password change.
      sessionStorage.removeItem('token')

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to change password. Please try again.'
      )
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  const renderPasswordField = (
    label,
    name,
    visibilityKey,
    placeholder
  ) => (
    <div className={styles.formGroup}>
      <label htmlFor={name}>{label}</label>

      <div className={styles.passwordInput}>
        <input
          id={name}
          name={name}
          type={showPasswords[visibilityKey] ? 'text' : 'password'}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          required
          autoComplete="off"
        />

        <button
          type="button"
          className={styles.eyeButton}
          onClick={() => togglePassword(visibilityKey)}
          aria-label={
            showPasswords[visibilityKey]
              ? 'Hide password'
              : 'Show password'
          }
        >
          {showPasswords[visibilityKey] ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
    </div>
  )

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <h2>Account Security</h2>
        <p>Manage your password and account security</p>
      </div>

      <div className={styles.securityCard}>
        <div className={styles.securityHeader}>
          <div className={styles.securityIcon}>
            <FiShield />
          </div>

          <div>
            <h3>Password Security</h3>
            <p>Keep your account secure with a strong password.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {renderPasswordField(
            'Current Password',
            'currentPassword',
            'current',
            'Enter current password'
          )}

          {renderPasswordField(
            'New Password',
            'newPassword',
            'new',
            'Enter new password'
          )}

          <small className={styles.hint}>
            Use at least 8 characters for your new password.
          </small>

          {renderPasswordField(
            'Confirm New Password',
            'confirmPassword',
            'confirm',
            'Re-enter new password'
          )}

          {message && (
            <p className={styles.message} role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            <FiLock />
            {loading ? 'Updating Password...' : 'Change Password'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default AccountSecurity
