import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Clock,
  CheckCircle2,
  Target,
  RefreshCw,
} from "lucide-react";

import reportService from "../services/reportService";
import type { Report } from "../types/report";

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;

  return `${hours} hr ${minutes} min`;
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function Reports() {
  const today = getLocalDate(new Date());

  const previousWeek = new Date();
  previousWeek.setDate(previousWeek.getDate() - 6);

  const [startDate, setStartDate] = useState(getLocalDate(previousWeek));
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadReport = useCallback(async () => {
    if (!startDate || !endDate) {
      setError("Please select both dates.");
      return;
    }

    if (startDate > endDate) {
      setError("Start date cannot be after end date.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await reportService.getOverview(startDate, endDate);
      setReport(response.data);
    } catch {
      setError(
        "Unable to load reports. Please check your login session and backend."
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    let cancelled = false;

    async function fetchReport() {
      if (!startDate || !endDate) {
        setError("Please select both dates.");
        setLoading(false);
        return;
      }

      if (startDate > endDate) {
        setError("Start date cannot be after end date.");
        setLoading(false);
        return;
      }

      try {
        const response = await reportService.getOverview(startDate, endDate);

        if (!cancelled) {
          setReport(response.data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load reports. Please check your login session and backend."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchReport();

    return () => {
      cancelled = true;
    };
  }, [startDate, endDate]);

  const dailyReports = report?.dailyReports ?? [];
  const categoryReports = report?.categoryReports ?? [];

  const maxDailyActivities = Math.max(
    1,
    ...dailyReports.map((item) => item.totalActivities)
  );

  return (
    <div className="reports-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ANALYTICS</p>
          <h1>Reports</h1>
          <p className="muted">
            Understand your activity and productivity trends.
          </p>
        </div>

        <button
          className="secondary-button"
          type="button"
          onClick={loadReport}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="dashboard-panel report-filter">
        <div className="report-filter-title">
          <CalendarDays size={20} />
          <strong>Select Report Period</strong>
        </div>

        <div className="report-filter-controls">
          <div>
            <label htmlFor="reportStartDate">Start Date</label>
            <input
              id="reportStartDate"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="reportEndDate">End Date</label>
            <input
              id="reportEndDate"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <button
            className="primary-button"
            type="button"
            onClick={loadReport}
            disabled={loading}
          >
            {loading ? "Loading..." : "Generate Report"}
          </button>
        </div>

        {error && <p className="form-error">{error}</p>}
      </section>

      {loading && !report ? (
        <div className="dashboard-panel">
          <p className="muted">Generating your report...</p>
        </div>
      ) : report ? (
        <>
          <div className="report-summary-grid">
            <div className="dashboard-panel report-stat-card">
              <div className="report-stat-icon activities">
                <BarChart3 size={21} />
              </div>
              <div>
                <p className="muted">Total Activities</p>
                <h2>{report.totalActivities}</h2>
              </div>
            </div>

            <div className="dashboard-panel report-stat-card">
              <div className="report-stat-icon completed">
                <CheckCircle2 size={21} />
              </div>
              <div>
                <p className="muted">Completed</p>
                <h2>{report.completedActivities}</h2>
              </div>
            </div>

            <div className="dashboard-panel report-stat-card">
              <div className="report-stat-icon time">
                <Clock size={21} />
              </div>
              <div>
                <p className="muted">Tracked Time</p>
                <h2>{formatDuration(report.totalTrackedSeconds)}</h2>
              </div>
            </div>

            <div className="dashboard-panel report-stat-card">
              <div className="report-stat-icon goals">
                <Target size={21} />
              </div>
              <div>
                <p className="muted">Completion Rate</p>
                <h2>{report.completionPercentage}%</h2>
              </div>
            </div>
          </div>

          <div className="report-status-grid">
            <div className="dashboard-panel report-status-card">
              <span className="status-dot completed-dot" />
              <div>
                <p className="muted">Completed</p>
                <h3>{report.completedActivities}</h3>
              </div>
            </div>

            <div className="dashboard-panel report-status-card">
              <span className="status-dot pending-dot" />
              <div>
                <p className="muted">Pending</p>
                <h3>{report.pendingActivities}</h3>
              </div>
            </div>

            <div className="dashboard-panel report-status-card">
              <span className="status-dot progress-dot" />
              <div>
                <p className="muted">In Progress</p>
                <h3>{report.inProgressActivities}</h3>
              </div>
            </div>
          </div>

          <div className="report-content-grid">
            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Daily Activity</h2>
                  <p className="muted">Activities recorded each day.</p>
                </div>
                <BarChart3 size={21} />
              </div>

              {dailyReports.length === 0 ? (
                <p className="muted">No daily data available.</p>
              ) : (
                <div className="daily-report-list">
                  {dailyReports.map((day) => {
                    const totalWidth =
                      (day.totalActivities / maxDailyActivities) * 100;

                    const completedWidth =
                      day.totalActivities > 0
                        ? (day.completedActivities / day.totalActivities) *
                          100
                        : 0;

                    return (
                      <div className="daily-report-item" key={day.date}>
                        <div className="daily-report-heading">
                          <strong>{formatDate(day.date)}</strong>
                          <span>
                            {day.completedActivities}/{day.totalActivities}{" "}
                            completed
                          </span>
                        </div>

                        <div className="daily-report-track">
                          <div
                            className="daily-report-total"
                            style={{ width: `${totalWidth}%` }}
                          >
                            <div
                              className="daily-report-completed"
                              style={{ width: `${completedWidth}%` }}
                            />
                          </div>
                        </div>

                        <p className="muted">
                          Tracked: {formatDuration(day.trackedSeconds)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Category Breakdown</h2>
                  <p className="muted">Activities grouped by category.</p>
                </div>
                <Target size={21} />
              </div>

              {categoryReports.length === 0 ? (
                <p className="muted">No category data available.</p>
              ) : (
                <div className="category-report-list">
                  {categoryReports.map((category) => {
                    const percentage =
                      category.totalActivities > 0
                        ? (category.completedActivities /
                            category.totalActivities) *
                          100
                        : 0;

                    return (
                      <div
                        className="category-report-item"
                        key={category.categoryName}
                      >
                        <div className="category-report-heading">
                          <strong>{category.categoryName}</strong>
                          <span>
                            {category.completedActivities}/
                            {category.totalActivities}
                          </span>
                        </div>

                        <div className="category-report-track">
                          <div
                            className="category-report-fill"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <p className="muted">
                          {Math.round(percentage)}% completed
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <p className="muted report-period">
            Report period: {formatDate(report.startDate)} –{" "}
            {formatDate(report.endDate)}
          </p>
        </>
      ) : (
        <div className="dashboard-panel empty-state">
          <BarChart3 size={32} />
          <h3>No report available</h3>
          <p className="muted">
            Select a date range and generate a report.
          </p>
        </div>
      )}
    </div>
  );
}