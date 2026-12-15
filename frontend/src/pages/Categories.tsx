import { useEffect, useState } from "react";
import { Plus, Tag, RefreshCw } from "lucide-react";
import { categoryService } from "../services/categoryService";
import type { Category } from "../types/category";

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#4F46E5");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadCategories() {
    try {
      const response = await categoryService.getAll();
      setCategories(response);
      setError("");
    } catch {
      setError(
        "Unable to load categories. Please check your login session and backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      try {
        const response = await categoryService.getAll();

        if (!cancelled) {
          setCategories(response);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load categories. Please check your login session and backend."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await categoryService.create({
        name: name.trim(),
        color,
      });

      setName("");
      setColor("#4F46E5");
      setSuccess("Category created successfully.");
      await loadCategories();
    } catch {
      setError("Unable to create category. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="categories-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ORGANIZATION</p>
          <h1>Categories</h1>
          <p className="muted">
            Organize your activities into meaningful groups.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            setLoading(true);
            void loadCategories();
          }}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="categories-layout">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Your Categories</h2>
              <p className="muted">{categories.length} categories created</p>
            </div>
            <Tag size={21} />
          </div>

          {loading ? (
            <p className="muted">Loading categories...</p>
          ) : categories.length === 0 ? (
            <div className="empty-state">
              <Tag size={32} />
              <h3>No categories yet</h3>
              <p className="muted">
                Create your first category using the form.
              </p>
            </div>
          ) : (
            <div className="category-list">
              {categories.map((category) => (
                <div className="category-item" key={category.id}>
                  <span
                    className="category-color"
                    style={{ backgroundColor: category.color || "#4F46E5" }}
                  />
                  <div className="category-item-details">
                    <strong>{category.name}</strong>
                    <span className="muted">
                      {category.color || "Default color"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Create Category</h2>
              <p className="muted">Add a new activity category.</p>
            </div>
            <Plus size={21} />
          </div>

          <form className="category-form" onSubmit={handleSubmit}>
            <label htmlFor="categoryName">Category Name</label>
            <input
              id="categoryName"
              type="text"
              placeholder="e.g. Work, Personal, Learning"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
            />

            <label htmlFor="categoryColor">Category Color</label>
            <div className="color-picker-row">
              <input
                id="categoryColor"
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
              />
              <span>{color.toUpperCase()}</span>
            </div>

            {error && <p className="form-error">{error}</p>}
            {success && <p className="form-success">{success}</p>}

            <button
              className="primary-button"
              type="submit"
              disabled={saving}
            >
              <Plus size={17} />
              {saving ? "Creating..." : "Create Category"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}