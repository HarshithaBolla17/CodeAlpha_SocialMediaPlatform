import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { getUploadUrl } from '../utils/api';
import { initials } from '../utils/helpers';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const loadSuggestions = useCallback(async () => {
    try {
      const { data } = await api.get('/users/suggestions');
      setSuggestions(data.users);
    } catch (err) {}
  }, []);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/users/search?q=${encodeURIComponent(query.trim())}`);
        setResults(data.users);
      } catch (err) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const list = query.trim() ? results : suggestions;

  return (
    <div className="page-container">
      <div className="search-input-wrap">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M20 20l-4.3-4.3" />
        </svg>
        <input
          className="search-input"
          placeholder="Search users by name or username"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {!query.trim() && <h4 className="search-section-title">Suggested for you</h4>}

      {loading ? (
        <div className="skeleton" style={{ height: 200 }} />
      ) : list.length === 0 ? (
        <p className="muted" style={{ marginTop: 20 }}>{query.trim() ? 'No users found.' : 'No suggestions right now.'}</p>
      ) : (
        <div className="follow-list">
          {list.map((u) => (
            <Link to={`/profile/${u.username}`} className="follow-list-item" key={u._id}>
              {u.avatar ? (
                <img src={getUploadUrl(u.avatar)} alt="" className="avatar" style={{ width: 48, height: 48 }} />
              ) : (
                <div className="avatar avatar-fallback" style={{ width: 48, height: 48 }}>
                  {initials(u.name)}
                </div>
              )}
              <div>
                <div className="post-author-name">{u.username}</div>
                <div className="tiny">{u.name}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Search;
