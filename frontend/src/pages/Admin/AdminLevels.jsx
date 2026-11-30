
import { useEffect, useState } from "react";
import {
  FiAward,
  FiPlus,
  FiEdit2,
  FiPower,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiX,
  FiLayers
} from "react-icons/fi";
import adminAPI from "../../services/adminAPI";
import styles from "./AdminLevels.module.css";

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
        err.response?.data?.message ||
        "Unable to load level configurations."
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

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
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
        err.response?.data?.message ||
        "Unable to save level configuration."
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
        err.response?.data?.message ||
        "Unable to change level status."
      );
    }
  };

  const activeCount = levels.filter((level) => level.isActive).length;
  const inactiveCount = levels.length - activeCount;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiLayers />
            ADMIN MANAGEMENT
          </div>
          <h1>Level Configuration</h1>
          <p>Create and manage user levels and XP requirements.</p>
        </div>

        <div className={styles.headerActions}>
          <button
            className={styles.refreshButton}
            onClick={fetchLevels}
            disabled={loading}
          >
            <FiRefreshCw className={loading ? styles.spinning : ""} />
            Refresh
          </button>

          <button
            className={styles.addButton}
            onClick={openCreateForm}
          >
            <FiPlus />
            Add New Level
          </button>
        </div>
      </div>

      {message && (
        <div className={styles.successMessage}>
          <FiCheckCircle />
          {message}
          <button onClick={() => setMessage("")} aria-label="Dismiss message">
            <FiX />
          </button>
        </div>
      )}

      {error && (
        <div className={styles.errorMessage}>
          <FiXCircle />
          {error}
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <FiX />
          </button>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <FiAward />
          </div>
          <div>
            <span>Total Levels</span>
            <strong>{levels.length}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>
            <FiCheckCircle />
          </div>
          <div>
            <span>Active Levels</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.inactiveIcon}`}>
            <FiPower />
          </div>
          <div>
            <span>Inactive Levels</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>
      </div>

      {showForm && (
        <section className={styles.formCard}>
          <div className={styles.formHeader}>
            <div>
              <h2>{editingId ? "Edit Level" : "Create New Level"}</h2>
              <p>
                {editingId
                  ? "Update the selected level configuration."
                  : "Enter the details for the new user level."}
              </p>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
            >
              <FiX />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="levelNumber">Level Number *</label>
                <input
                  id="levelNumber"
                  type="number"
                  name="levelNumber"
                  min="1"
                  step="1"
                  value={form.levelNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="levelName">Level Name *</label>
                <input
                  id="levelName"
                  type="text"
                  name="levelName"
                  value={form.levelName}
                  onChange={handleChange}
                  placeholder="Enter level name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="requiredXP">Required XP *</label>
                <input
                  id="requiredXP"
                  type="number"
                  name="requiredXP"
                  min="0"
                  step="1"
                  value={form.requiredXP}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="badgeImage">Badge Image URL or Path</label>
                <input
                  id="badgeImage"
                  type="text"
                  name="badgeImage"
                  value={form.badgeImage}
                  onChange={handleChange}
                  placeholder="Optional badge image URL or path"
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="description">Description</label>
                <input
                  id="description"
                  type="text"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter a short description"
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="reason">
                  Reason for {editingId ? "updating" : "creating"} this level *
                </label>
                <textarea
                  id="reason"
                  name="reason"
                  rows="3"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Enter a reason for the audit log"
                  required
                />
              </div>
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveButton}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <FiRefreshCw className={styles.spinning} />
                    Saving...
                  </>
                ) : (
                  <>
                    <FiCheckCircle />
                    {editingId ? "Update Level" : "Create Level"}
                  </>
                )}
              </button>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>All Levels</h2>
            <p>Manage the XP progression structure.</p>
          </div>
          <span className={styles.recordCount}>
            {levels.length} Total
          </span>
        </div>

        {loading ? (
          <div className={styles.stateMessage}>
            <FiRefreshCw className={styles.spinning} />
            <p>Loading levels...</p>
          </div>
        ) : levels.length === 0 ? (
          <div className={styles.stateMessage}>
            <FiAward />
            <h3>No levels configured yet</h3>
            <p>Use Add New Level to create your first level.</p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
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
                {levels.map((level) => (
                  <tr key={level._id}>
                    <td>
                      <div className={styles.levelNumber}>
                        <FiAward />
                        {level.levelNumber}
                      </div>
                    </td>

                    <td>
                      <strong className={styles.levelName}>
                        {level.levelName}
                      </strong>
                    </td>

                    <td className={styles.xpValue}>
                      {Number(level.requiredXP).toLocaleString()} XP
                    </td>

                    <td className={styles.descriptionCell}>
                      {level.description || "—"}
                    </td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          level.isActive ? styles.active : styles.inactive
                        }`}
                      >
                        {level.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          className={styles.editButton}
                          onClick={() => openEditForm(level)}
                        >
                          <FiEdit2 />
                          Edit
                        </button>

                        <button
                          className={
                            level.isActive
                              ? styles.deactivateButton
                              : styles.activateButton
                          }
                          onClick={() => handleStatusChange(level)}
                        >
                          <FiPower />
                          {level.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className={styles.note}>
        <FiAward />
        <p>
          <strong>Note:</strong> Changing XP requirements can affect users'
          displayed level progress because progression uses the active level
          configurations.
        </p>
      </div>
    </div>
  );
}

export default AdminLevels;
