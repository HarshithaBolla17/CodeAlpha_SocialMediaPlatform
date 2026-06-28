import { useEffect, useState, useCallback, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../utils/api';
import PostCard from '../components/PostCard';
import StoriesBar from '../components/StoriesBar';
import PostModal from '../components/PostModal';

const Home = () => {
  const { createModalOpen, setCreateModalOpen } = useOutletContext();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const sentinelRef = useRef(null);

  const loadFeed = useCallback(async (pageNum = 1, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const { data } = await api.get(`/posts/feed?page=${pageNum}&limit=10`);
      setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
      setHasMore(data.hasMore);
      setPage(pageNum);
    } catch (err) {
      // soft fail
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(1, false);
  }, [loadFeed]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          loadFeed(page + 1, true);
        }
      },
      { threshold: 0.5 }
    );
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, page, loadFeed]);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <div className="page-container">
      <StoriesBar />

      {loading ? (
        Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton post-skeleton" />)
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <h3>Your feed is quiet</h3>
          <p className="muted">Follow people or share your first post to get the loop going.</p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onDeleted={handlePostDeleted}
              onUpdated={handlePostUpdated}
              onEditRequest={setEditingPost}
            />
          ))}
          <div ref={sentinelRef} style={{ height: 1 }} />
          {loadingMore && <div className="skeleton post-skeleton" />}
          {!hasMore && posts.length > 0 && <p className="tiny feed-end">You're all caught up</p>}
        </>
      )}

      {createModalOpen && (
        <PostModal onClose={() => setCreateModalOpen(false)} onCreated={handlePostCreated} onUpdated={handlePostUpdated} />
      )}
      {editingPost && (
        <PostModal
          editingPost={editingPost}
          onClose={() => setEditingPost(null)}
          onCreated={handlePostCreated}
          onUpdated={handlePostUpdated}
        />
      )}
    </div>
  );
};

export default Home;
