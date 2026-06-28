import { useState, useRef } from 'react';
import api, { getUploadUrl } from '../utils/api';
import { useToast } from '../context/ToastContext';

const EditProfileModal = ({ profile, onClose, onUpdated }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: profile.name, username: profile.username, bio: profile.bio || '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(profile.avatar ? getUploadUrl(profile.avatar) : null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('username', form.username);
      formData.append('bio', form.bio);
      if (avatarFile) formData.append('avatar', avatarFile);

      const { data } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Profile updated', 'success');
      onUpdated(data.user);
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit profile</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="avatar-edit-row">
            {preview ? (
              <img src={preview} alt="" className="avatar" style={{ width: 72, height: 72 }} />
            ) : (
              <div className="avatar avatar-fallback" style={{ width: 72, height: 72 }} />
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
              Change photo
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="visually-hidden" onChange={handleFile} />
          </div>

          <label className="field-label">Name</label>
          <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />

          <label className="field-label">Username</label>
          <input
            className="input"
            value={form.username}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase() }))}
            required
            minLength={3}
          />

          <label className="field-label">Bio</label>
          <textarea
            className="input textarea"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            maxLength={160}
            rows={3}
          />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
