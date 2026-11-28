
import { useEffect, useState } from "react";
import adminAPI from "../../services/adminAPI";

const initialForm = {
  name: "",
  description: "",
  badgeImage: "",
  unlockRequirements: "",
  requiredXP: 0,
  reason: "",
};

function AdminAchievements() {
  const [achievements, setAchievements] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminAPI.get("/admin/achievements");
      setAchievements(response.data.achievements || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load achievements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (achievement) => {
    setEditingId(achievement._id);
    setForm({
      name: achievement.name || "",
      description: achievement.description || "",
      badgeImage: achievement.badgeImage || "",
      unlockRequirements: achievement.unlockRequirements || "",
      requiredXP: achievement.requiredXP ?? 0,
      reason: "",
    });
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        requiredXP: Number(form.requiredXP),
      };

      if (editingId) {
        await adminAPI.put(`/admin/achievements/${editingId}`, payload);
        setMessage("Achievement updated successfully.");
      } else {
        await adminAPI.post("/admin/achievements", payload);
        setMessage("Achievement created successfully.");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);
      await fetchAchievements();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save achievement."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (achievement) => {
    const nextStatus = !achievement.isActive;

    const reason = window.prompt(
      `Enter a reason to ${nextStatus ? "activate" : "deactivate"} "${achievement.name}":`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("A reason is required.");
      return;
    }

    try {
      setError("");
      setMessage("");

      await adminAPI.patch(
        `/admin/achievements/${achievement._id}/status`,
        {
          isActive: nextStatus,
          reason: reason.trim(),
        }
      );

      setMessage(
        `Achievement ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await fetchAchievements();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update achievement status."
      );
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Achievement Management</h2>
          <p className="text-muted mb-0">
            Create, update and manage user achievements.
          </p>
        </div>

        <button className="btn btn-primary" onClick={openCreateForm}>
          + Add Achievement
        </button>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {showForm && (
        <div className="card shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0">
              {editingId ? "Edit Achievement" : "Create Achievement"}
            </h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Achievement Name *</label>
                  <input
                    className="form-control"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Required XP *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    name="requiredXP"
                    value={form.requiredXP}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description *</label>
                  <textarea
                    className="form-control"
                    name="description"
                    rows="2"
                    value={form.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Unlock Requirements *</label>
                  <textarea
                    className="form-control"
                    name="unlockRequirements"
                    rows="2"
                    value={form.unlockRequirements}
                    onChange={handleChange}
                    placeholder="Describe what the user must do to unlock this achievement."
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Badge Image URL</label>
                  <input
                    className="form-control"
                    name="badgeImage"
                    value={form.badgeImage}
                    onChange={handleChange}
                    placeholder="Optional image URL"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Reason for Change *</label>
                  <textarea
                    className="form-control"
                    name="reason"
                    rows="2"
                    value={form.reason}
                    onChange={handleChange}
                    placeholder="Reason for creating or updating this achievement"
                    required
                  />
                </div>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Achievement"
                    : "Create Achievement"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="mb-0">
            All Achievements ({achievements.length})
          </h5>
        </div>

        <div className="card-body">
          {loading ? (
            <p className="text-muted mb-0">Loading achievements...</p>
          ) : achievements.length === 0 ? (
            <p className="text-muted mb-0">No achievements found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Required XP</th>
                    <th>Unlock Requirements</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {achievements.map((achievement) => (
                    <tr key={achievement._id}>
                      <td className="fw-semibold">
                        {achievement.name}
                      </td>

                      <td>{achievement.description}</td>

                      <td>{achievement.requiredXP}</td>

                      <td>{achievement.unlockRequirements}</td>

                      <td>
                        <span
                          className={`badge ${
                            achievement.isActive
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {achievement.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-2 flex-wrap">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => openEditForm(achievement)}
                          >
                            Edit
                          </button>

                          <button
                            className={`btn btn-sm ${
                              achievement.isActive
                                ? "btn-outline-danger"
                                : "btn-outline-success"
                            }`}
                            onClick={() =>
                              handleStatusChange(achievement)
                            }
                          >
                            {achievement.isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminAchievements;
