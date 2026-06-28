import { useState, useRef, useEffect } from 'react';
import api, { getUploadUrl } from '../utils/api';
import { useToast } from '../context/ToastContext';

const PostModal = ({ onClose, onCreated, onUpdated, editingPost }) => {
  const { showToast } = useToast();
  const [caption, setCaption] = useState(editingPost?.caption || '');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(editingPost?.image ? getUploadUrl(editingPost.image) : null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const isEditing = Boolean(editingPost);

  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !imageFile && !preview) {
      showToast('Add a photo or write a caption', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('caption', caption);
      if (imageFile) formData.append('image', imageFile);

      if (isEditing) {
        const { data } = await api.put(`/posts/${editingPost._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Post updated', 'success');
        onUpdated(data.post);
      } else {
        const { data } = await api.post('/posts', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Post shared', 'success');
        onCreated(data.post);
      }
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Something went wrong', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEditing ? 'Edit post' : 'Create post'}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="image-upload-zone" onClick={() => fileInputRef.current?.click()}>
            {preview ? (
              <img src={preview} alt="Preview" className="image-upload-preview" />
            ) : (
              <div className="image-upload-placeholder">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="9" cy="9" r="1.6" fill="currentColor" stroke="none" />
                  <path d="M21 15l-5-5-4 4-2-2-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Click to add a photo</span>
              </div>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="visually-hidden" onChange={handleFileChange} />

          <textarea
            className="input textarea"
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={2200}
            rows={3}
          />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Share post'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostModal;
