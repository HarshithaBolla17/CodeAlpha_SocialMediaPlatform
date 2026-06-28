import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUploadUrl } from '../utils/api';
import { initials } from '../utils/helpers';

const Icon = ({ name }) => {
  const paths = {
    home: <path d="M3 11.5 12 4l9 7.5M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" />,
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M20 20l-4.3-4.3" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
  };
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

const BottomNav = ({ onCreatePost }) => {
  const { user } = useAuth();

  return (
    <div className="bottom-nav">
      <div className="bottom-nav-inner">
        <NavLink to="/" end className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}>
          <Icon name="home" />
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}>
          <Icon name="search" />
        </NavLink>
        <button className="bottom-nav-link" onClick={onCreatePost}>
          <Icon name="plus" />
        </button>
        <NavLink to={`/profile/${user?.username}`} className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}>
          {user?.avatar ? (
            <img src={getUploadUrl(user.avatar)} alt="" className="avatar bottom-nav-avatar" />
          ) : (
            <div className="avatar bottom-nav-avatar avatar-fallback" style={{ fontSize: 10 }}>
              {initials(user?.name)}
            </div>
          )}
        </NavLink>
      </div>
    </div>
  );
};

export default BottomNav;
