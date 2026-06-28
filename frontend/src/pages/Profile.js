import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getUploadUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils/helpers';
import PostCard from '../components/PostCard';
import PostModal from '../components/PostModal';
import EditProfileModal from '../components/EditProfileModal';
import FollowListModal from '../components/FollowListModal';

const Profile = () => {
  const { username } = useParams();
  const { user: currentUser, updateUserInContext } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [postCount, setPostCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [followListType, setFollowListType] = useState(null); // 'followers' | 'following'

  const isOwnProfile = currentUser?.username === username;

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${username}`);
      setProfile(data.user);
      setPostCount(data.postCount);
      setIsFollowing(data.isFollowing);

      const postsRes = await api.get(`/posts/user/${data.user._id}`);
      setPosts(postsRes.data.posts);
    } catch (err) {
      showToast('User not found', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFollowToggle = async () => {
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await api.post(`/users/${profile._id}/unfollow`);
        setIsFollowing(false);
        setProfile((p) => ({ ...p, followers: p.followers.filter((id) => id !== currentUser._id) }));
      } else {
        await api.post(`/users/${profile._id}/follow`);
        setIsFollowing(true);
        setProfile((p) => ({ ...p, followers: [...p.followers, currentUser._id] }));
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    } finally {
      setFollowLoading(false);
    }
  };

  const handlePostUpdated = (updated) => setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  const handlePostDeleted = (id) => {
    setPosts((prev) => prev.filter((p) => p._id !== id));
    setPostCount((c) => c - 1);
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="profile-header-skeleton skeleton" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="page-container">
      <div className="profile-header">
        {profile.avatar ? (
          <img src={getUploadUrl(profile.avatar)} alt="" className="avatar profile-avatar" />
        ) : (
          <div className="avatar profile-avatar avatar-fallback" style={{ fontSize: 32 }}>
            {initials(profile.name)}
          </div>
        )}

        <div className="profile-info">
          <div className="profile-info-top">
            <h2>{profile.username}</h2>
            {isOwnProfile ? (
              <button className="btn btn-secondary btn-sm" onClick={() => setShowEditProfile(true)}>
                Edit profile
              </button>
            ) : (
              <button
                className={`btn btn-sm ${isFollowing ? 'btn-following' : 'btn-primary'}`}
                onClick={handleFollowToggle}
                disabled={followLoading}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          <div className="profile-stats">
            <span>
              <strong>{postCount}</strong> posts
            </span>
            <button className="profile-stat-btn" onClick={() => setFollowListType('followers')}>
              <strong>{profile.followers.length}</strong> followers
            </button>
            <button className="profile-stat-btn" onClick={() => setFollowListType('following')}>
              <strong>{profile.following.length}</strong> following
            </button>
          </div>

          <div className="profile-name">{profile.name}</div>
          {profile.bio && <div className="profile-bio">{profile.bio}</div>}
        </div>
      </div>

      <div className="profile-tabs">
        <div className="profile-tab active">Posts</div>
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <h3>No posts yet</h3>
          <p className="muted">{isOwnProfile ? 'Share your first post with the world.' : "This user hasn't posted yet."}</p>
        </div>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} onDeleted={handlePostDeleted} onUpdated={handlePostUpdated} onEditRequest={setEditingPost} />
          ))}
        </div>
      )}

      {editingPost && (
        <PostModal editingPost={editingPost} onClose={() => setEditingPost(null)} onCreated={() => {}} onUpdated={handlePostUpdated} />
      )}

      {showEditProfile && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEditProfile(false)}
          onUpdated={(updated) => {
            setProfile((p) => ({ ...p, ...updated }));
            updateUserInContext(updated);
          }}
        />
      )}

      {followListType && (
        <FollowListModal
          userId={profile._id}
          type={followListType}
          onClose={() => setFollowListType(null)}
        />
      )}
    </div>
  );
};

export default Profile;
