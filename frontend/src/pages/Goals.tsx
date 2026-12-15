import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Target,
  Pencil,
  Trash2,
  CalendarDays,
  X,
} from "lucide-react";

import goalService from "../services/goalService";
import type { Goal, GoalRequest } from "../types/goal";

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} hr`;

  return `${hours} hr ${remainingMinutes} min`;
}

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filterDate, setFilterDate] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [targetMinutes, setTargetMinutes] = useState("60");
  const [goalDate, setGoalDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const loadGoals = useCallback(async () => {
    try {
      setError("");

      const response = filterDate
        ? await goalService.getByDate(filterDate)
        : await goalService.getAll();

      setGoals(response.data);
    } catch {
      setError(
        "Unable to load goals. Please check your login session and backend."
      );
    } finally {
      setLoading(false);
    }
  }, [filterDate]);

  useEffect(() => {
    let cancelled = false;

    async function fetchGoals() {
      try {
        const response = filterDate
          ? await goalService.getByDate(filterDate)
          : await goalService.getAll();

        if (!cancelled) {
          setGoals(response.data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load goals. Please check your login session and backend."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchGoals();

    return () => {
      cancelled = true;
    };
  }, [filterDate]);

  function resetForm() {
    setTitle("");
    setTargetMinutes("60");
    setGoalDate(new Date().toISOString().slice(0, 10));
    setEditingId(null);
  }

  function handleEdit(goal: Goal) {
    setEditingId(goal.id);
    setTitle(goal.title);
    setTargetMinutes(String(goal.targetMinutes));
    setGoalDate(goal.goalDate);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const minutes = Number(targetMinutes);

    if (!title.trim()) {
      setError("Please enter a goal title.");
      return;
    }

    if (!Number.isInteger(minutes) || minutes <= 0) {
      setError("Target minutes must be a positive whole number.");
      return;
    }

    if (!goalDate) {
      setError("Please select a goal date.");
      return;
    }

    const request: GoalRequest = {
      title: title.trim(),
      targetMinutes: minutes,
      goalDate,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId !== null) {
        await goalService.update(editingId, request);
        setSuccess("Goal updated successfully.");
      } else {
        await goalService.create(request);
        setSuccess("Goal created successfully.");
      }

      resetForm();
      await loadGoals();
    } catch {
      setError("Unable to save the goal. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this goal?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await goalService.delete(id);

      if (editingId === id) resetForm();

      setSuccess("Goal deleted successfully.");
      await loadGoals();
    } catch {
      setError("Unable to delete this goal.");
    }
  }

  const totalTargetMinutes = goals.reduce(
    (total, goal) => total + goal.targetMinutes,
    0
  );

  return (
    <div className="goals-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PRODUCTIVITY</p>
          <h1>Goals</h1>
          <p className="muted">
            Set daily targets and stay focused on what matters.
          </p>
        </div>
      </div>

      <div className="goal-summary-grid">
        <div className="dashboard-panel goal-summary-card">
          <Target size={23} />
          <div>
            <p className="muted">Goals displayed</p>
            <h2>{goals.length}</h2>
          </div>
        </div>

        <div className="dashboard-panel goal-summary-card">
          <CalendarDays size={23} />
          <div>
            <p className="muted">Combined target time</p>
            <h2>{formatMinutes(totalTargetMinutes)}</h2>
          </div>
        </div>
      </div>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>{editingId !== null ? "Edit Goal" : "Create Goal"}</h2>
            <p className="muted">
              Define a target duration and the date you want to achieve it.
            </p>
          </div>

          {editingId !== null && (
            <button
              className="secondary-button"
              type="button"
              onClick={resetForm}
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>

        <form className="goal-form" onSubmit={handleSubmit}>
          <div className="goal-form-grid">
            <div>
              <label htmlFor="goalTitle">Goal Title</label>
              <input
                id="goalTitle"
                type="text"
                placeholder="e.g. Learn React"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={255}
                required
              />
            </div>

            <div>
              <label htmlFor="targetMinutes">Target Duration (minutes)</label>
              <input
                id="targetMinutes"
                type="number"
                min="1"
                step="1"
                value={targetMinutes}
                onChange={(event) => setTargetMinutes(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="goalDate">Goal Date</label>
              <input
                id="goalDate"
                type="date"
                value={goalDate}
                onChange={(event) => setGoalDate(event.target.value)}
                required
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <button className="primary-button" type="submit" disabled={saving}>
            <Plus size={17} />
            {saving
              ? "Saving..."
              : editingId !== null
                ? "Update Goal"
                : "Create Goal"}
          </button>
        </form>
      </section>

      <section className="dashboard-panel">
        <div className="panel-heading goal-list-heading">
          <div>
            <h2>Your Goals</h2>
            <p className="muted">Manage your productivity targets.</p>
          </div>

          <div className="goal-date-filter">
            <CalendarDays size={17} />
            <input
              type="date"
              aria-label="Filter goals by date"
              value={filterDate}
              onChange={(event) => setFilterDate(event.target.value)}
            />
            {filterDate && (
              <button
                type="button"
                className="text-button"
                onClick={() => setFilterDate("")}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <p className="muted">Loading goals...</p>
        ) : goals.length === 0 ? (
          <div className="empty-state">
            <Target size={32} />
            <h3>No goals found</h3>
            <p className="muted">
              {filterDate
                ? "There are no goals for this date."
                : "Create your first productivity goal above."}
            </p>
          </div>
        ) : (
          <div className="goal-list">
            {goals.map((goal) => (
              <div className="goal-item" key={goal.id}>
                <div className="goal-item-icon">
                  <Target size={21} />
                </div>

                <div className="goal-item-details">
                  <h3>{goal.title}</h3>
                  <p className="muted">
                    Target: {formatMinutes(goal.targetMinutes)}
                  </p>
                  <p className="muted">Goal date: {goal.goalDate}</p>
                </div>

                <div className="goal-item-actions">
                  <button
                    className="goal-action-button"
                    type="button"
                    title="Edit goal"
                    onClick={() => handleEdit(goal)}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="goal-action-button delete"
                    type="button"
                    title="Delete goal"
                    onClick={() => handleDelete(goal.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}