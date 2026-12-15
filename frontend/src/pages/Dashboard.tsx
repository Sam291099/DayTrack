
import { useEffect, useState } from "react";
import {
  Plus,
  CalendarDays,
} from "lucide-react";

import StatCard from "../components/StatCard";
import {
  dashboardService,
  type DashboardSummary,
} from "../services/dashboardService";

function formatTrackedTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}m`;
}

export default function Dashboard() {
  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const data = await dashboardService.getSummary();

        if (active) {
          setSummary(data);
        }
      } catch (err) {
        if (active) {
          setError(
            "Unable to load dashboard data. Please check your login session and backend."
          );
        }
        console.error("Dashboard loading failed:", err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Good morning! 👋</h1>
          <p className="muted">
            Here's what's happening with your productivity today.
          </p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Add Activity
        </button>
      </div>

      <div className="date-banner">
        <CalendarDays size={18} />
        <span>Today's productivity overview</span>
      </div>

      {loading && (
        <p className="muted">Loading your dashboard...</p>
      )}

      {error && (
        <div className="dashboard-panel">
          <p role="alert">{error}</p>
        </div>
      )}

      {summary && !loading && (
        <>
          <section className="stats-grid">
            <StatCard
              title="Total Activities"
              value={String(summary.totalActivities)}
              subtitle="Activities planned today"
              icon="activities"
            />

            <StatCard
              title="Completed"
              value={String(summary.completedActivities)}
              subtitle="Activities completed"
              icon="completed"
            />

            <StatCard
              title="Time Tracked"
              value={formatTrackedTime(summary.totalTrackedSeconds)}
              subtitle="Total focus time"
              icon="time"
            />

            <StatCard
              title="Goals Progress"
              value={`${summary.goalCompletionPercentage}%`}
              subtitle={`${summary.completedGoals} of ${summary.totalGoals} goals completed`}
              icon="goals"
            />
          </section>

          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h2>Activity Overview</h2>
                <p className="muted">
                  Your current activity status
                </p>
              </div>
            </div>

            <div className="activity-list">
              <div className="activity-row">
                <div className="activity-indicator" />
                <div className="activity-details">
                  <strong>Completed</strong>
                  <span>Activities finished</span>
                </div>
                <strong>{summary.completedActivities}</strong>
              </div>

              <div className="activity-row">
                <div className="activity-indicator" />
                <div className="activity-details">
                  <strong>In Progress</strong>
                  <span>Activities currently underway</span>
                </div>
                <strong>{summary.inProgressActivities}</strong>
              </div>

              <div className="activity-row">
                <div className="activity-indicator" />
                <div className="activity-details">
                  <strong>Pending</strong>
                  <span>Activities awaiting completion</span>
                </div>
                <strong>{summary.pendingActivities}</strong>
              </div>
            </div>
          </section>

          <section className="dashboard-panel progress-panel">
            <div className="panel-heading">
              <div>
                <h2>Daily Goal</h2>
                <p className="muted">
                  Your daily productivity target
                </p>
              </div>
              <strong>
                {summary.goalCompletionPercentage}%
              </strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, summary.goalCompletionPercentage)
                  )}%`,
                }}
              />
            </div>

            <p className="muted">
              {summary.completedGoals} completed out of{" "}
              {summary.totalGoals} goals
            </p>
          </section>
        </>
      )}
    </div>
  );
}
