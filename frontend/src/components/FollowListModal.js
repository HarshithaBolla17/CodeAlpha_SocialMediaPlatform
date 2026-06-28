import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getUploadUrl } from '../utils/api';
import { initials } from '../utils/helpers';

const FollowListModal = ({ userId, type, onClose }) => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/users/${userId}/${type}`)
      .then(({ data }) => setList(data[type]))
      .finally(() => setLoading(false));
  }, [userId, type]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{type === 'followers' ? 'Followers' : 'Following'}</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="follow-list">
          {loading ? (
            <div className="skeleton" style={{ height: 200, margin: 20 }} />
          ) : list.length === 0 ? (
            <p className="muted" style={{ padding: 20 }}>No users yet.</p>
          ) : (
            list.map((u) => (
              <Link to={`/profile/${u.username}`} className="follow-list-item" key={u._id} onClick={onClose}>
                {u.avatar ? (
                  <img src={getUploadUrl(u.avatar)} alt="" className="avatar" style={{ width: 44, height: 44 }} />
                ) : (
                  <div className="avatar avatar-fallback" style={{ width: 44, height: 44 }}>
                    {initials(u.name)}
                  </div>
                )}
                <div>
                  <div className="post-author-name">{u.username}</div>
                  <div className="tiny">{u.name}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowListModal;
