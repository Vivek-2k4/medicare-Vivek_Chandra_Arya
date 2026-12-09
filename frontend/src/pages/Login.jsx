import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login(formData);

      const dashboardRoutes = {
        ADMIN: "/dashboard/admin",
        DOCTOR: "/dashboard/doctor",
        PATIENT: "/dashboard/patient",
        PHARMACIST: "/dashboard/pharmacist",
      };

      navigate(dashboardRoutes[user.role] || "/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left section */}
        <div className="login-info">
          <Link to="/" className="login-brand">
            <div className="brand-icon">
              <HeartPulse size={25} />
            </div>
            <span>
              Medi<span>Care</span>
            </span>
          </Link>

          <div className="login-info-content">
            <span className="login-label">
              YOUR HEALTH, OUR PRIORITY
            </span>

            <h1>
              Welcome Back to
              <span> Better Healthcare.</span>
            </h1>

            <p>
              Access your personalized healthcare dashboard
              and manage everything in one place.
            </p>

            <div className="login-benefit">
              <ShieldCheck size={22} />
              <span>Secure and protected access to your account</span>
            </div>
          </div>

          <p className="login-info-footer">
            © 2026 MediCare. All rights reserved.
          </p>
        </div>

        {/* Right section */}
        <div className="login-form-section">
          <div className="login-form-wrapper">

            <div className="login-heading">
              <h2>Sign In</h2>
              <p>
                Enter your credentials to access your account.
              </p>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>

                <div className="input-wrapper">
                  <Mail size={19} />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>

                <div className="input-wrapper">
                  <Lock size={19} />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="login-spinner" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            <div className="login-register">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </div>

            <Link to="/" className="back-home">
              ← Back to Homepage
            </Link>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;