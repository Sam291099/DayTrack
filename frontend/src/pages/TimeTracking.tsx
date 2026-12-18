
import { useCallback, useEffect, useState } from "react";
import { Play, Pause, Square, Clock, RefreshCw } from "lucide-react";

import { activityService } from "../services/activityService";
import timeTrackingService from "../services/timeTrackingService";

import type { Activity } from "../types/activity";
import type { TimeEntry } from "../types/timeEntry";

interface ActivityTimeData {
  activity: Activity;
  entries: TimeEntry[];
}

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
}

function getEntryDuration(entry: TimeEntry, now: number) {
  if (entry.endTime && entry.durationSeconds != null) {
    return entry.durationSeconds;
  }

  if (!entry.endTime) {
    const start = new Date(entry.startTime).getTime();
    return Math.max(0, Math.floor((now - start) / 1000));
  }

  return entry.durationSeconds ?? 0;
}

export default function TimeTracking() {
  const [items, setItems] = useState<ActivityTimeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyActivityId, setBusyActivityId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const loadData = useCallback(async () => {
  await Promise.resolve();

  try {
    setLoading(true);
    setError("");

    const activities: Activity[] = await activityService.getAll();

    const results = await Promise.all(
      activities.map(async (activity) => {
        const response = await timeTrackingService.getAll(activity.id);

        return {
          activity,
          entries: response.data,
        };
      })
    );

    setItems(results);
  } catch {
    setError(
      "Unable to load time tracking data. Check your login session and backend."
    );
  } finally {
    setLoading(false);
  }
}, []);

    useEffect(() => {
  let cancelled = false;

  const initialLoad = Promise.resolve().then(() => {
    if (!cancelled) {
      void loadData();
    }
  });

  return () => {
    cancelled = true;
    void initialLoad;
  };
}, [loadData]);

  async function performAction(
    activityId: number,
    action: "start" | "pause" | "resume" | "stop"
  ) {
    try {
      setBusyActivityId(activityId);
      setError("");

      await timeTrackingService[action](activityId);
      await loadData();
    } catch {
      setError(
        `Unable to ${action} the timer. Please check the timer state and try again.`
      );
    } finally {
      setBusyActivityId(null);
    }
  }

  const totalTrackedSeconds = items.reduce((total, item) => {
    return (
      total +
      item.entries.reduce(
        (sum, entry) => sum + getEntryDuration(entry, now),
        0
      )
    );
  }, 0);

  const runningCount = items.filter((item) =>
    item.entries.some((entry) => !entry.endTime)
  ).length;

  return (
    <div className="time-tracking-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PRODUCTIVITY</p>
          <h1>Time Tracking</h1>
          <p className="muted">
            Track the time you spend on your activities.
          </p>
        </div>

        <button
          className="secondary-button"
          type="button"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="time-summary-grid">
        <div className="dashboard-panel time-summary-card">
          <Clock size={22} />
          <div>
            <p className="muted">Total tracked time</p>
            <h2>{formatDuration(totalTrackedSeconds)}</h2>
          </div>
        </div>

        <div className="dashboard-panel time-summary-card">
          <Play size={22} />
          <div>
            <p className="muted">Currently running</p>
            <h2>{runningCount}</h2>
          </div>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Activity Timers</h2>
            <p className="muted">
              Start a timer against an activity to record your time.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading activities...</p>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <Clock size={32} />
            <h3>No activities found</h3>
            <p className="muted">
              Create an activity before tracking time.
            </p>
          </div>
        ) : (
          <div className="timer-list">
            {items.map(({ activity, entries }) => {
              const activeEntry = entries.find(
                (entry) => !entry.endTime
              );

              const trackedSeconds = entries.reduce(
                (sum, entry) => sum + getEntryDuration(entry, now),
                0
              );

              const isBusy = busyActivityId === activity.id;

              return (
                <div className="timer-item" key={activity.id}>
                  <div className="timer-info">
                    <h3>{activity.title}</h3>
                    <span className={`status-badge ${activity.status.toLowerCase().replace("_", "-")}`}>
                      {activity.status.replace("_", " ")}
                    </span>
                    <p className="muted">
                      Total: {formatDuration(trackedSeconds)}
                    </p>
                  </div>

                  <div className="timer-controls">
                    {activeEntry ? (
                      <>
                        <span className="live-timer">
                          {formatDuration(
                            getEntryDuration(activeEntry, now)
                          )}
                        </span>

                        <button
                          className="timer-button pause-button"
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            performAction(activity.id, "pause")
                          }
                          title="Pause timer"
                        >
                          <Pause size={17} />
                          Pause
                        </button>

                        <button
                          className="timer-button stop-button"
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            performAction(activity.id, "stop")
                          }
                          title="Stop timer"
                        >
                          <Square size={15} />
                          Stop
                        </button>
                      </>
                    ) : entries.length === 0 ? (
                      <button
                        className="timer-button start-button"
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          performAction(activity.id, "start")
                        }
                      >
                        <Play size={17} />
                        Start
                      </button>
                    ) : (
                      <button
                        className="timer-button start-button"
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          performAction(activity.id, "resume")
                        }
                      >
                        <Play size={17} />
                        Resume
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
