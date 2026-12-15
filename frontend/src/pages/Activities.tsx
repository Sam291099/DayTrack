import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, RefreshCw } from "lucide-react";
import { activityService } from "../services/activityService";
import { categoryService } from "../services/categoryService";
import type {
  Activity,
  ActivityRequest,
  ActivityPriority,
  ActivityStatus,
} from "../types/activity";
import type { Category } from "../types/category";

const emptyForm: ActivityRequest = {
  categoryId: 0,
  title: "",
  description: "",
  activityDate: new Date().toISOString().slice(0, 10),
  priority: "MEDIUM",
  status: "PENDING",
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ActivityRequest>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError("");

      const [activityData, categoryData] = await Promise.all([
        activityService.getAll(),
        categoryService.getAll(),
      ]);

      setActivities(activityData);
      setCategories(categoryData);
    } catch (err) {
      console.error("Failed to load activities or categories:", err);
      setError("Unable to load data. Please check your login session.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const [activityData, categoryData] = await Promise.all([
          activityService.getAll(),
          categoryService.getAll(),
        ]);

        if (!cancelled) {
          setActivities(activityData);
          setCategories(categoryData);
          setError("");
        }
      } catch (err) {
        console.error("Failed to load activities or categories:", err);
        if (!cancelled) {
          setError("Unable to load data. Please check your login session.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch = activity.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || activity.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEditForm(activity: Activity) {
    setEditingId(activity.id);
    setForm({
      categoryId: activity.categoryId,
      title: activity.title,
      description: activity.description ?? "",
      activityDate: activity.activityDate,
      priority: activity.priority,
      status: activity.status,
    });
    setShowForm(true);
  }

  function updateField<K extends keyof ActivityRequest>(
    field: K,
    value: ActivityRequest[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form.categoryId <= 0) {
      setError("Please select a category.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await activityService.update(editingId, form);
      } else {
        await activityService.create(form);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      console.error("Activity save failed:", err);
      setError("Unable to save activity. Please check your input and login.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    try {
      setError("");
      await activityService.delete(id);
      await loadData();
    } catch (err) {
      console.error("Activity deletion failed:", err);
      setError("Unable to delete activity.");
    }
  }

  function getCategoryName(categoryId: number) {
    return (
      categories.find((category) => category.id === categoryId)?.name ??
      "Unknown category"
    );
  }

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MANAGEMENT</p>
          <h1>Activities</h1>
          <p className="muted">
            Plan, organize and track your daily activities.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateForm}
          disabled={categories.length === 0}
          type="button"
        >
          <Plus size={18} />
          Add Activity
        </button>
      </div>

      {error && (
        <div className="dashboard-panel" role="alert">
          {error}
        </div>
      )}

      {categories.length === 0 && !loading && (
        <div className="dashboard-panel">
          <p>
            No categories available. Create a category before adding an
            activity.
          </p>
        </div>
      )}

      {showForm && (
        <section className="dashboard-panel">
          <div className="panel-heading">
            <h2>{editingId ? "Edit Activity" : "Create Activity"}</h2>
            <button
              className="text-button"
              onClick={() => setShowForm(false)}
              type="button"
            >
              <X size={18} />
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="activity-form">
            <label>
              Activity title
              <input
                required
                maxLength={255}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Enter activity title"
              />
            </label>

            <label>
              Category
              <select
                required
                value={form.categoryId || ""}
                onChange={(e) =>
                  updateField("categoryId", Number(e.target.value))
                }
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your activity"
                rows={3}
              />
            </label>

            <label>
              Activity date
              <input
                required
                type="date"
                value={form.activityDate}
                onChange={(e) => updateField("activityDate", e.target.value)}
              />
            </label>

            <label>
              Priority
              <select
                value={form.priority}
                onChange={(e) =>
                  updateField("priority", e.target.value as ActivityPriority)
                }
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) =>
                  updateField("status", e.target.value as ActivityStatus)
                }
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </label>

            <button className="primary-button" type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Activity"
                  : "Create Activity"}
            </button>
          </form>
        </section>
      )}

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>All Activities</h2>
            <p className="muted">
              {filteredActivities.length} activities found
            </p>
          </div>

          <button
            className="text-button"
            type="button"
            onClick={() => {
              setLoading(true);
              void loadData();
            }}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="activity-toolbar">
          <div className="search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activities..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        {loading ? (
          <p className="muted">Loading activities...</p>
        ) : filteredActivities.length === 0 ? (
          <p className="muted">
            No activities found. Create your first activity!
          </p>
        ) : (
          <div className="activity-list">
            {filteredActivities.map((activity) => (
              <div className="activity-row" key={activity.id}>
                <div
                  className="activity-indicator"
                  style={{
                    background:
                      categories.find((c) => c.id === activity.categoryId)
                        ?.color || "#8a78e8",
                  }}
                />

                <div className="activity-details">
                  <strong>{activity.title}</strong>
                  <span>
                    {getCategoryName(activity.categoryId)} ·{" "}
                    {activity.activityDate} · {activity.priority} priority
                  </span>
                </div>

                <span
                  className={`status-badge ${activity.status
                    .toLowerCase()
                    .replace("_", "-")}`}
                >
                  {activity.status.replace("_", " ")}
                </span>

                <button
                  className="text-button"
                  type="button"
                  title="Edit activity"
                  onClick={() => openEditForm(activity)}
                >
                  <Pencil size={16} />
                </button>

                <button
                  className="text-button"
                  type="button"
                  title="Delete activity"
                  onClick={() => handleDelete(activity.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}