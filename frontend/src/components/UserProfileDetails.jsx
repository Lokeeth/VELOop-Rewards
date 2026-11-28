
import { useEffect, useState } from 'react'

import {
  FiUser,
  FiMail,
  FiPhone,
  FiHash,
  FiEdit2,
  FiSave,
  FiX,
} from 'react-icons/fi'

import styles from './UserProfileDetails.module.css'
import API from '../services/api'

function UserProfileDetails({ profile, onProfileUpdated }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
  })

  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
      })
    }
  }, [profile])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  const handleEdit = () => {
    setFormData({
      fullName: profile.fullName || '',
      phone: profile.phone || '',
    })

    setMessage('')
    setError('')
    setIsEditing(true)
  }

  const handleCancel = () => {
    setFormData({
      fullName: profile.fullName || '',
      phone: profile.phone || '',
    })

    setError('')
    setIsEditing(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await API.patch('/profile/me', {
        fullName: formData.fullName,
        phone: formData.phone,
      })

      onProfileUpdated(response.data.profile)

      setMessage('Profile updated successfully!')
      setIsEditing(false)

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (!profile) {
    return null
  }

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2>My Profile</h2>
          <p>View and manage your personal information</p>
        </div>

        {!isEditing && (
          <button
            className={styles.editButton}
            onClick={handleEdit}
          >
            <FiEdit2 />
            Edit Profile
          </button>
        )}
      </div>

      <div className={styles.profileCard}>
        <div className={styles.profileHeader}>
          <div className={styles.avatar}>
            <FiUser />
          </div>

          <div>
            <h3>{profile.fullName}</h3>
            <span>VELOop Member</span>
          </div>
        </div>

        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}

        {isEditing ? (
          <form
            className={styles.editForm}
            onSubmit={handleSubmit}
          >
            <h3>Edit Personal Information</h3>

            <div className={styles.formGroup}>
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                minLength={2}
                maxLength={60}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={profile.email}
                readOnly
              />
              <small>Email address cannot be changed here.</small>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
                pattern="[0-9+() -]{7,20}"
                title="Enter a valid phone number"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="userId">User ID</label>
              <input
                id="userId"
                type="text"
                value={profile.userId}
                readOnly
              />
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveButton}
                disabled={saving}
              >
                <FiSave />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleCancel}
                disabled={saving}
              >
                <FiX />
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <FiUser />
              <div>
                <span>Full Name</span>
                <strong>{profile.fullName}</strong>
              </div>
            </div>

            <div className={styles.detailItem}>
              <FiMail />
              <div>
                <span>Email Address</span>
                <strong>{profile.email}</strong>
              </div>
            </div>

            <div className={styles.detailItem}>
              <FiPhone />
              <div>
                <span>Phone Number</span>
                <strong>{profile.phone || 'Not provided'}</strong>
              </div>
            </div>

            <div className={styles.detailItem}>
              <FiHash />
              <div>
                <span>User ID</span>
                <strong>{profile.userId}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default UserProfileDetails
