
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiLock,
  FiMail,
  FiEye,
  FiEyeOff,
  FiShield,
  FiUser
} from "react-icons/fi";
import adminAPI from "../../services/adminAPI";
import styles from "./AdminLogin.module.css";

function AdminLogin({ onLogin }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Use a dedicated demo account here.
  const fillDemoCredentials = () => {
    setFormData({
      email: "admin1@gmail.com",
      password: "admin1@12345"
    });
    setError("");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await adminAPI.post(
        "/admin/auth/login",
        formData
      );

      const { token, admin } = response.data;

      if (!token || !admin) {
        throw new Error("Invalid login response.");
      }

      sessionStorage.setItem("adminToken", token);
      sessionStorage.setItem("adminInfo", JSON.stringify(admin));

      onLogin();
      navigate("/admin/dashboard", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.backgroundGlow}></div>

      <div className={styles.loginCard}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            VELO<span>op</span>
          </div>

          <div className={styles.adminBadge}>
            <FiShield />
            <span>ADMIN PORTAL</span>
          </div>
        </div>

        <div className={styles.heading}>
          <h1>Welcome Back</h1>
          <p>Sign in to access your administration panel.</p>
        </div>

        <div className={styles.divider}></div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="admin-email">Email Address</label>

            <div className={styles.inputWrapper}>
              <FiMail className={styles.inputIcon} />

              <input
                id="admin-email"
                type="email"
                name="email"
                placeholder="Enter your admin email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="admin-password">Password</label>

            <div className={styles.inputWrapper}>
              <FiLock className={styles.inputIcon} />

              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={styles.loginButton}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In to Admin Panel"}
          </button>

          <button
            type="button"
            className={styles.demoButton}
            onClick={fillDemoCredentials}
            disabled={loading}
          >
            <FiUser />
            Fill Demo Credentials
          </button>
        </form>

        <div className={styles.securityNote}>
          <FiLock />
          <span>Secure administrator access</span>
        </div>
      </div>

      <p className={styles.footer}>
        VELOop Rewards Management System
      </p>
    </div>
  );
}

export default AdminLogin;
