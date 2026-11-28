
import { useEffect, useState } from "react";
import adminAPI from "../../services/adminAPI";

const emptyForm = {
  levelNumber: "",
  levelName: "",
  requiredXP: "",
  badgeImage: "",
  description: "",
  reason: "",
};

function AdminLevels() {
  const [levels, setLevels] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchLevels = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.get("/admin/levels");
      setLevels(response.data.levels || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load level configurations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (level) => {
    setEditingId(level._id);
    setForm({
      levelNumber: level.levelNumber,
      levelName: level.levelName,
      requiredXP: level.requiredXP,
      badgeImage: level.badgeImage || "",
      description: level.description || "",
      reason: "",
    });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        levelNumber: Number(form.levelNumber),
        requiredXP: Number(form.requiredXP),
      };

      if (editingId) {
        await adminAPI.put(`/admin/levels/${editingId}`, payload);
        setMessage("Level updated successfully.");
      } else {
        await adminAPI.post("/admin/levels", payload);
        setMessage("Level created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchLevels();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save level configuration."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (level) => {
    const nextStatus = !level.isActive;
    const reason = window.prompt(
      `Enter the reason for ${nextStatus ? "activating" : "deactivating"} this level:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("A reason is required.");
      return;
    }

    try {
      setError("");
      setMessage("");

      await adminAPI.patch(`/admin/levels/${level._id}/status`, {
        isActive: nextStatus,
        reason: reason.trim(),
      });

      setMessage(
        `Level ${nextStatus ? "activated" : "deactivated"} successfully.`
      );
      await fetchLevels();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to change level status."
      );
    }
  };

  if (loading) {
    return <div className="container py-4">Loading levels...</div>;
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="mb-1">Level Configuration</h2>
          <p className="text-muted mb-0">
            Create and manage user levels and XP requirements.
          </p>
        </div>

        <button className="btn btn-primary" onClick={openCreateForm}>
          + Add New Level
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
          <div className="card-header">
            <h5 className="mb-0">
              {editingId ? "Edit Level" : "Create New Level"}
            </h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Level Number</label>
                  <input
                    type="number"
                    name="levelNumber"
                    className="form-control"
                    min="1"
                    step="1"
                    value={form.levelNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Level Name</label>
                  <input
                    type="text"
                    name="levelName"
                    className="form-control"
                    value={form.levelName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Required XP</label>
                  <input
                    type="number"
                    name="requiredXP"
                    className="form-control"
                    min="0"
                    step="1"
                    value={form.requiredXP}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Badge Image URL or Path</label>
                  <input
                    type="text"
                    name="badgeImage"
                    className="form-control"
                    value={form.badgeImage}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    name="description"
                    className="form-control"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">
                    Reason for {editingId ? "updating" : "creating"} this level
                  </label>
                  <textarea
                    name="reason"
                    className="form-control"
                    rows="2"
                    value={form.reason}
                    onChange={handleChange}
                    placeholder="Enter a reason for the audit log"
                    required
                  />
                </div>
              </div>

              <div className="d-flex gap-2 mt-3">
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Level"
                    : "Create Level"}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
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
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">All Levels</h5>
          <span className="badge bg-secondary">
            {levels.length} Total
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Level</th>
                <th>Name</th>
                <th>Required XP</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {levels.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No levels configured yet.
                  </td>
                </tr>
              ) : (
                levels.map((level) => (
                  <tr key={level._id}>
                    <td>{level.levelNumber}</td>
                    <td>
                      <strong>{level.levelName}</strong>
                    </td>
                    <td>{Number(level.requiredXP).toLocaleString()} XP</td>
                    <td>{level.description || "—"}</td>
                    <td>
                      <span
                        className={`badge ${
                          level.isActive ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {level.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditForm(level)}
                        >
                          Edit
                        </button>

                        <button
                          className={`btn btn-sm ${
                            level.isActive
                              ? "btn-outline-danger"
                              : "btn-outline-success"
                          }`}
                          onClick={() => handleStatusChange(level)}
                        >
                          {level.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted small mt-3">
        Note: Changing XP requirements can affect users' displayed level
        progress because progression uses the active level configurations.
      </p>
    </div>
  );
}

export default AdminLevels;
