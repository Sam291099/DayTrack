import { useEffect, useState } from "react";
import {
  User as UserIcon,
  Mail,
  ShieldCheck,
  RefreshCw,
  Settings as SettingsIcon,
} from "lucide-react";

import userService from "../services/userService";
import type { User } from "../types/user";

export default function Settings() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProfile() {
    try {
      setError("");

      const response = await userService.getCurrentUser();
      setUser(response.data);
    } catch {
      setError(
        "Unable to load account information. Please check your login session and backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchProfile() {
      try {
        const response = await userService.getCurrentUser();

        if (!cancelled) {
          setUser(response.data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load account information. Please check your login session and backend."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PREFERENCES</p>
          <h1>Settings</h1>
          <p className="muted">
            View your account information and security details.
          </p>
        </div>
      </div>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Account Information</h2>
            <p className="muted">
              Your registered DayTrack account details.
            </p>
          </div>
          <UserIcon size={22} />
        </div>

        {loading ? (
          <p className="muted">Loading account information...</p>
        ) : error ? (
          <div className="settings-error">
            <p className="form-error">{error}</p>
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                setLoading(true);
                void loadProfile();
              }}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : user ? (
          <div className="profile-details">
            <div className="profile-avatar">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="profile-field">
              <span className="profile-field-icon">
                <UserIcon size={18} />
              </span>
              <div>
                <label>Full Name</label>
                <strong>{user.name}</strong>
              </div>
            </div>

            <div className="profile-field">
              <span className="profile-field-icon">
                <Mail size={18} />
              </span>
              <div>
                <label>Email Address</label>
                <strong>{user.email}</strong>
              </div>
            </div>

            <div className="profile-field">
              <span className="profile-field-icon">
                <SettingsIcon size={18} />
              </span>
              <div>
                <label>User ID</label>
                <strong>{user.id}</strong>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Security</h2>
            <p className="muted">
              Information about your account authentication.
            </p>
          </div>
          <ShieldCheck size={22} />
        </div>

        <div className="security-information">
          <div className="security-status">
            <ShieldCheck size={21} />
            <div>
              <strong>JWT Authentication</strong>
              <p className="muted">
                DayTrack uses token-based authentication for protected APIs.
              </p>
            </div>
          </div>

          <p className="muted security-note">
            Your account details are retrieved from the authenticated backend
            session. Password changes and profile editing are not available
            through the current backend endpoints.
          </p>
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Application Information</h2>
            <p className="muted">
              About your productivity management application.
            </p>
          </div>
          <SettingsIcon size={22} />
        </div>

        <div className="application-information">
          <div>
            <span>Application</span>
            <strong>DayTrack</strong>
          </div>
          <div>
            <span>Description</span>
            <strong>
              Daily Activity and Productivity Management System
            </strong>
          </div>
          <div>
            <span>Frontend</span>
            <strong>React + TypeScript + Vite</strong>
          </div>
          <div>
            <span>Backend</span>
            <strong>Java + Spring Boot</strong>
          </div>
          <div>
            <span>Database</span>
            <strong>PostgreSQL</strong>
          </div>
        </div>
      </section>
    </div>
  );
}