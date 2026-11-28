
import { useState } from 'react'
import { FiUser, FiMail, FiLock } from 'react-icons/fi'
import API from '../../services/api'

function Register({ onRegister }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await API.post('/auth/register', formData)

      sessionStorage.setItem('token', response.data.token)
      onRegister()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '12px',
    margin: '10px 0 20px',
    borderRadius: '8px',
    border: '1px solid #41465e',
    background: '#161827',
    color: '#fff',
    boxSizing: 'border-box',
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#161827',
      padding: '20px',
    }}>
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#20243a',
          padding: '32px',
          borderRadius: '16px',
          color: '#fff',
          boxSizing: 'border-box',
        }}
      >
        <h2>Create Account</h2>
        <p style={{ color: '#a0a5b8' }}>
          Join VELOop Rewards
        </p>

        <label>Full Name</label>
        <FiUser />
        <input
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
          style={inputStyle}
        />

        <label>Email Address</label>
        <FiMail />
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
          style={inputStyle}
        />

        <label>Password</label>
        <FiLock />
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Minimum 8 characters"
          minLength={8}
          required
          style={inputStyle}
        />

        {error && (
          <p style={{ color: '#ff7777' }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '13px',
            border: 'none',
            borderRadius: '8px',
            background: '#4778ed',
            color: '#fff',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
    </div>
  )
}

export default Register
