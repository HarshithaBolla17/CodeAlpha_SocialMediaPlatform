import { useEffect, useRef, useState, useCallback } from 'react';
import api, { getUploadUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { timeAgo, initials } from '../utils/helpers';

const STORY_DURATION = 5000;

const StoryViewer = ({ groups, startIndex, onClose, onDeleted }) => {
  const { user } = useAuth();
  const [groupIndex, setGroupIndex] = useState(startIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef(null);

  const group = groups[groupIndex];
  const story = group?.stories[storyIndex];

  const goNext = useCallback(() => {
    if (!group) return;
    if (storyIndex < group.stories.length - 1) {
      setStoryIndex((i) => i + 1);
      setProgress(0);
    } else if (groupIndex < groups.length - 1) {
      setGroupIndex((i) => i + 1);
      setStoryIndex(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [group, storyIndex, groupIndex, groups.length, onClose]);

  const goPrev = useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex((i) => i - 1);
      setProgress(0);
    } else if (groupIndex > 0) {
      const prevGroup = groups[groupIndex - 1];
      setGroupIndex((i) => i - 1);
      setStoryIndex(prevGroup.stories.length - 1);
      setProgress(0);
    }
  }, [storyIndex, groupIndex, groups]);

  useEffect(() => {
    if (!story) return;
    if (story.user._id !== user?._id) {
      api.post(`/stories/${story._id}/view`).catch(() => {});
    }
  }, [story, user]);

  useEffect(() => {
    if (paused || !story) return;
    intervalRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          goNext();
          return 0;
        }
        return p + 100 / (STORY_DURATION / 50);
      });
    }, 50);
    return () => clearInterval(intervalRef.current);
  }, [paused, story, goNext]);

  if (!group || !story) return null;

  const isOwn = story.user._id === user?._id;

  const handleDelete = async () => {
    if (!window.confirm('Delete this story?')) return;
    try {
      await api.delete(`/stories/${story._id}`);
      onClose();
      onDeleted?.();
    } catch (err) {
      // ignore
    }
  };

  return (
    <div className="story-viewer-overlay" onClick={onClose}>
      <div
        className="story-viewer"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={() => setPaused(true)}
        onMouseUp={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div className="story-progress-row">
          {group.stories.map((s, idx) => (
            <div className="story-progress-track" key={s._id}>
              <div
                className="story-progress-fill"
                style={{
                  width: idx < storyIndex ? '100%' : idx === storyIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        <div className="story-viewer-header">
          <div className="story-viewer-user">
            {story.user.avatar ? (
              <img src={getUploadUrl(story.user.avatar)} alt="" className="avatar" style={{ width: 32, height: 32 }} />
            ) : (
              <div className="avatar avatar-fallback" style={{ width: 32, height: 32, fontSize: 12 }}>
                {initials(story.user.name)}
              </div>
            )}
            <span className="story-viewer-username">{story.user.username}</span>
            <span className="tiny">{timeAgo(story.createdAt)}</span>
          </div>
          <div className="story-viewer-actions">
            {isOwn && (
              <button className="story-viewer-delete" onClick={handleDelete} aria-label="Delete story">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m1 0-.6 12.2a2 2 0 0 1-2 1.8H9.6a2 2 0 0 1-2-1.8L7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <button className="story-viewer-close" onClick={onClose} aria-label="Close">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <img src={getUploadUrl(story.image)} alt="" className="story-viewer-image" />

        <button className="story-nav story-nav-prev" onClick={goPrev} aria-label="Previous story" />
        <button className="story-nav story-nav-next" onClick={goNext} aria-label="Next story" />

        {story.caption && <div className="story-viewer-caption">{story.caption}</div>}
      </div>
    </div>
  );
};

export default StoryViewer;
