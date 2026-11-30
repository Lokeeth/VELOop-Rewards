
import { useState } from "react";
import { FiLock, FiMail, FiUser } from "react-icons/fi";
import API from "../../services/api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Replace these placeholders locally.
  // WARNING: Values placed in frontend code are publicly visible.
  const fillDemoCredentials = () => {
    setEmail("test1@gmail.com");
    setPassword("test1@123");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      sessionStorage.setItem("token", response.data.token);
      onLogin();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <form onSubmit={handleSubmit} style={cardStyle}>
        <h2>Welcome Back</h2>
        <p style={{ color: "#a0a5b8" }}>
          Login to your VELOop Rewards account
        </p>

        <label>Email Address</label>
        <div style={fieldStyle}>
          <FiMail />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            style={inputStyle}
          />
        </div>

        <label>Password</label>
        <div style={fieldStyle}>
          <FiLock />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            style={inputStyle}
          />
        </div>

        {error && <p style={{ color: "#ff7777" }}>{error}</p>}

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <button
          type="button"
          onClick={fillDemoCredentials}
          style={demoButtonStyle}
        >
          <FiUser /> Fill Demo Credentials
        </button>
      </form>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  background: "#161827",
  padding: "20px",
};

const cardStyle = {
  width: "100%",
  maxWidth: "420px",
  background: "#20243a",
  padding: "32px",
  borderRadius: "16px",
  color: "#fff",
};

const fieldStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  margin: "10px 0 20px",
};

const inputStyle = {
  flex: 1,
  minWidth: 0,
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #41465e",
  background: "#161827",
  color: "#fff",
};

const buttonStyle = {
  width: "100%",
  padding: "13px",
  border: "none",
  borderRadius: "8px",
  background: "#4778ed",
  color: "#fff",
  fontWeight: "bold",
  cursor: "pointer",
};

const demoButtonStyle = {
  ...buttonStyle,
  marginTop: "12px",
  background: "#303954",
  border: "1px solid #536487",
};

export default Login;
