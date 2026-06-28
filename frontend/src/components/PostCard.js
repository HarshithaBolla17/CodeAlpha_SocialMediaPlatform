import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getUploadUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { timeAgo, initials } from '../utils/helpers';

const HeartIcon = ({ filled }) => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill={filled ? '#ff6a3d' : 'none'} stroke={filled ? '#ff6a3d' : 'currentColor'} strokeWidth="1.8">
    <path d="M12 20.5s-7.5-4.6-10-9.4C.5 7.8 2.3 4.5 5.8 4.1c2-.2 3.7.8 4.7 2.4 1-1.6 2.7-2.6 4.7-2.4 3.5.4 5.3 3.7 3.8 7-2.5 4.8-10 9.4-10 9.4z" strokeLinejoin="round" />
  </svg>
);

const CommentIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M21 11.5a8.38 8.38 0 0 1-9 8.4 9 9 0 1 1 9-8.4z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const PostCard = ({ post, onDeleted, onUpdated, onEditRequest }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [liked, setLiked] = useState(post.likes.includes(user?._id));
  const [likeCount, setLikeCount] = useState(post.likes.length);
  const [comments, setComments] = useState(post.comments);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const isOwner = post.user._id === user?._id;

  const handleLike = async () => {
    setLiked((l) => !l);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      setLikeCount(data.likes.length);
      setLiked(data.liked);
    } catch (err) {
      setLiked((l) => !l);
      setLikeCount((c) => (liked ? c + 1 : c - 1));
      showToast('Could not update like', 'error');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: commentText.trim() });
      setComments(data.comments);
      setCommentText('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add comment', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/posts/${post._id}/comment/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      showToast('Could not delete comment', 'error');
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      showToast('Post deleted', 'success');
      onDeleted?.(post._id);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete post', 'error');
    }
    setMenuOpen(false);
  };

  return (
    <article className="post-card card">
      <div className="post-header">
        <Link to={`/profile/${post.user.username}`} className="post-author">
          {post.user.avatar ? (
            <img src={getUploadUrl(post.user.avatar)} alt="" className="avatar" style={{ width: 40, height: 40 }} />
          ) : (
            <div className="avatar avatar-fallback" style={{ width: 40, height: 40 }}>
              {initials(post.user.name)}
            </div>
          )}
          <div>
            <div className="post-author-name">{post.user.username}</div>
            <div className="tiny">{timeAgo(post.createdAt)}</div>
          </div>
        </Link>

        {isOwner && (
          <div className="post-menu-wrap">
            <button className="post-menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Post options">
              <MoreIcon />
            </button>
            {menuOpen && (
              <div className="post-menu-dropdown">
                <button
                  onClick={() => {
                    onEditRequest?.(post);
                    setMenuOpen(false);
                  }}
                >
                  Edit post
                </button>
                <button className="danger" onClick={handleDeletePost}>
                  Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.image && (
        <div className="post-image-wrap">
          <img src={getUploadUrl(post.image)} alt="" className="post-image" loading="lazy" />
        </div>
      )}

      <div className="post-actions">
        <button className={`post-action-btn ${liked ? 'liked' : ''}`} onClick={handleLike} aria-label="Like post">
          <HeartIcon filled={liked} />
        </button>
        <button className="post-action-btn" onClick={() => setShowComments((s) => !s)} aria-label="Comment on post">
          <CommentIcon />
        </button>
      </div>

      <div className="post-body">
        {likeCount > 0 && (
          <div className="post-likes">
            {likeCount} {likeCount === 1 ? 'like' : 'likes'}
          </div>
        )}
        {post.caption && (
          <div className="post-caption">
            <Link to={`/profile/${post.user.username}`} className="post-caption-username">
              {post.user.username}
            </Link>{' '}
            {post.caption}
          </div>
        )}
        {comments.length > 0 && !showComments && (
          <button className="post-view-comments" onClick={() => setShowComments(true)}>
            View all {comments.length} comment{comments.length !== 1 ? 's' : ''}
          </button>
        )}
      </div>

      {showComments && (
        <div className="post-comments">
          {comments.map((c) => (
            <div className="comment-row" key={c._id}>
              <Link to={`/profile/${c.user.username}`} className="comment-username">
                {c.user.username}
              </Link>
              <span className="comment-text">{c.text}</span>
              {(c.user._id === user?._id || isOwner) && (
                <button className="comment-delete" onClick={() => handleDeleteComment(c._id)} aria-label="Delete comment">
                  &times;
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <form className="comment-form" onSubmit={handleComment}>
        <input
          type="text"
          className="comment-input"
          placeholder="Add a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          maxLength={500}
        />
        <button type="submit" className="comment-post-btn" disabled={!commentText.trim() || submittingComment}>
          Post
        </button>
      </form>
    </article>
  );
};

export default PostCard;
