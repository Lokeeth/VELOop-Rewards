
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
import styles from "./AdminAchievements.module.css";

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

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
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
        err.response?.data?.message ||
        "Failed to update achievement status."
      );
    }
  };

  const activeCount = achievements.filter(
    (achievement) => achievement.isActive
  ).length;

  const inactiveCount = achievements.length - activeCount;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.eyebrow}>
            <FiLayers />
            ADMIN MANAGEMENT
          </div>
          <h1>Achievement Management</h1>
          <p>Create, update and manage user achievements.</p>
        </div>

        <div className={styles.headerActions}>
          <button
            className={styles.refreshButton}
            onClick={fetchAchievements}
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
            Add Achievement
          </button>
        </div>
      </div>

      {message && (
        <div className={styles.successMessage}>
          <FiCheckCircle />
          {message}
          <button
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <FiX />
          </button>
        </div>
      )}

      {error && (
        <div className={styles.errorMessage}>
          <FiXCircle />
          {error}
          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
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
            <span>Total Achievements</span>
            <strong>{achievements.length}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>
            <FiCheckCircle />
          </div>
          <div>
            <span>Active</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.inactiveIcon}`}>
            <FiPower />
          </div>
          <div>
            <span>Inactive</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>
      </div>

      {showForm && (
        <section className={styles.formCard}>
          <div className={styles.formHeader}>
            <div>
              <h2>
                {editingId ? "Edit Achievement" : "Create Achievement"}
              </h2>
              <p>
                {editingId
                  ? "Update the selected achievement details."
                  : "Enter the details for a new achievement."}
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
                <label htmlFor="achievementName">
                  Achievement Name *
                </label>
                <input
                  id="achievementName"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter achievement name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="requiredXP">Required XP *</label>
                <input
                  id="requiredXP"
                  type="number"
                  min="0"
                  step="1"
                  name="requiredXP"
                  value={form.requiredXP}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  rows="2"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe this achievement"
                  required
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="unlockRequirements">
                  Unlock Requirements *
                </label>
                <textarea
                  id="unlockRequirements"
                  name="unlockRequirements"
                  rows="2"
                  value={form.unlockRequirements}
                  onChange={handleChange}
                  placeholder="Describe what the user must do to unlock this achievement."
                  required
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="badgeImage">Badge Image URL</label>
                <input
                  id="badgeImage"
                  name="badgeImage"
                  value={form.badgeImage}
                  onChange={handleChange}
                  placeholder="Optional image URL"
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="reason">Reason for Change *</label>
                <textarea
                  id="reason"
                  name="reason"
                  rows="2"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Reason for creating or updating this achievement"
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
                    {editingId
                      ? "Update Achievement"
                      : "Create Achievement"}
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
            <h2>All Achievements</h2>
            <p>Review and manage configured achievements.</p>
          </div>
          <span className={styles.recordCount}>
            {achievements.length} Total
          </span>
        </div>

        {loading ? (
          <div className={styles.stateMessage}>
            <FiRefreshCw className={styles.spinning} />
            <p>Loading achievements...</p>
          </div>
        ) : achievements.length === 0 ? (
          <div className={styles.stateMessage}>
            <FiAward />
            <h3>No achievements found</h3>
            <p>Use Add Achievement to create your first achievement.</p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Achievement</th>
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
                    <td>
                      <div className={styles.achievementName}>
                        <div className={styles.achievementIcon}>
                          <FiAward />
                        </div>
                        <strong>{achievement.name}</strong>
                      </div>
                    </td>

                    <td className={styles.descriptionCell}>
                      {achievement.description || "—"}
                    </td>

                    <td className={styles.xpValue}>
                      {Number(achievement.requiredXP || 0).toLocaleString()} XP
                    </td>

                    <td className={styles.requirementsCell}>
                      {achievement.unlockRequirements || "—"}
                    </td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          achievement.isActive
                            ? styles.active
                            : styles.inactive
                        }`}
                      >
                        {achievement.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          className={styles.editButton}
                          onClick={() => openEditForm(achievement)}
                        >
                          <FiEdit2 />
                          Edit
                        </button>

                        <button
                          className={
                            achievement.isActive
                              ? styles.deactivateButton
                              : styles.activateButton
                          }
                          onClick={() => handleStatusChange(achievement)}
                        >
                          <FiPower />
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
      </section>
    </div>
  );
}

export default AdminAchievements;
