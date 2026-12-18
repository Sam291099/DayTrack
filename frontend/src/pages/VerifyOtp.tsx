import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Activity, Mail } from "lucide-react";
import authService from "../services/authService";
import axios from "axios";

export default function VerifyOtp() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  async function handleVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the six-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      await authService.verifyOtp({ email, otp });

      navigate("/login", {
        replace: true,
        state: { message: "Email verified successfully. You can now sign in." },
      });
        } catch (err: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;

      setError(
        message ||
          "OTP verification failed. Please check the code and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setSuccess("");

    try {
      setResending(true);

      const response = await authService.resendOtp(email);

      setSuccess(response.message || "A new OTP has been sent to your email.");
      setOtp("");
      setCountdown(30);
        } catch (err: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;

      setError(message || "Unable to resend OTP. Please try again.");
    } finally {
      setResending(false);
    }
  }

  if (!email) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h2>Verification email missing</h2>
          <p className="muted">
            Please start by creating your account.
          </p>
          <Link to="/register" className="auth-link">
            Go to registration
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <Activity size={30} />
          <h1>DayTrack</h1>
          <p>Daily Activity and Productivity Management</p>
        </div>

        <h2>Verify your email</h2>
        <p className="muted">
          We sent a six-digit verification code to:
        </p>
        <p className="verification-email">{email}</p>

        <form className="login-form" onSubmit={handleVerify}>
          <label htmlFor="otp">Verification Code</label>
          <div className="login-input">
            <Mail size={18} />
            <input
              id="otp"
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <button
            className="primary-button login-submit"
            type="submit"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        <div className="resend-otp">
          <span>Didn't receive the code?</span>

          {countdown > 0 ? (
            <span className="muted">
              Resend available in {countdown}s
            </span>
          ) : (
            <button
              type="button"
              className="text-button"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? "Sending..." : "Resend OTP"}
            </button>
          )}
        </div>

        <p className="auth-switch">
          Already verified? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}