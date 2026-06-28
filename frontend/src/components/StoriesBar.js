import { useEffect, useRef, useState } from 'react';
import api, { getUploadUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils/helpers';
import StoryViewer from './StoryViewer';

const StoriesBar = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingIndex, setViewingIndex] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const loadStories = async () => {
    try {
      const { data } = await api.get('/stories/feed');
      setGroups(data.storyGroups);
    } catch (err) {
      // silent fail, stories are non-critical
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  const handleAddStory = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      await api.post('/stories', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('Story added', 'success');
      loadStories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to upload story', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const myGroupIndex = groups.findIndex((g) => g.user._id === user?._id);
  const hasOwnStory = myGroupIndex !== -1;

  return (
    <>
      <div className="stories-bar">
        <div className="story-item" onClick={() => (hasOwnStory ? setViewingIndex(myGroupIndex) : fileInputRef.current?.click())}>
          <div className={`story-ring ${hasOwnStory ? 'has-story' : 'no-story'}`}>
            {user?.avatar ? (
              <img src={getUploadUrl(user.avatar)} alt="" className="avatar story-avatar" />
            ) : (
              <div className="avatar story-avatar avatar-fallback">{initials(user?.name)}</div>
            )}
            <button
              className="story-add-btn"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              disabled={uploading}
              aria-label="Add story"
            >
              +
            </button>
          </div>
          <span className="story-label">Your story</span>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" className="visually-hidden" onChange={handleAddStory} />

        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div className="story-item" key={i}>
                <div className="skeleton story-avatar" style={{ borderRadius: '50%' }} />
              </div>
            ))
          : groups
              .filter((g) => g.user._id !== user?._id)
              .map((group, idx) => (
                <div
                  className="story-item"
                  key={group.user._id}
                  onClick={() => setViewingIndex(groups.findIndex((g) => g.user._id === group.user._id))}
                >
                  <div className={`story-ring ${group.hasUnseen ? 'has-story' : 'seen-story'}`}>
                    {group.user.avatar ? (
                      <img src={getUploadUrl(group.user.avatar)} alt="" className="avatar story-avatar" />
                    ) : (
                      <div className="avatar story-avatar avatar-fallback">{initials(group.user.name)}</div>
                    )}
                  </div>
                  <span className="story-label">{group.user.username}</span>
                </div>
              ))}
      </div>

      {viewingIndex !== null && (
        <StoryViewer
          groups={groups}
          startIndex={viewingIndex}
          onClose={() => setViewingIndex(null)}
          onDeleted={loadStories}
        />
      )}
    </>
  );
};

export default StoriesBar;
