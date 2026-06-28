import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUploadUrl } from '../utils/api';
import { initials } from '../utils/helpers';
import LogoMark from './LogoMark';

const navItems = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/search', label: 'Search', icon: 'search' },
];

const Icon = ({ name }) => {
  const paths = {
    home: <path d="M3 11.5 12 4l9 7.5M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" />,
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M20 20l-4.3-4.3" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3.6" />
        <path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4" />
      </>
    ),
    logout: (
      <>
        <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 16l4-4-4-4M20 12H9" />
      </>
    ),
  };
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

const Sidebar = ({ onCreatePost }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" onClick={() => navigate('/')}>
        <LogoMark size={32} />
        <span>LoopSpace</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            end
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <button className="sidebar-link sidebar-link-btn" onClick={onCreatePost}>
          <Icon name="plus" />
          <span>Create</span>
        </button>

        <NavLink
          to={`/profile/${user?.username}`}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          {user?.avatar ? (
            <img src={getUploadUrl(user.avatar)} alt="" className="avatar sidebar-avatar" />
          ) : (
            <div className="avatar sidebar-avatar avatar-fallback">{initials(user?.name)}</div>
          )}
          <span>Profile</span>
        </NavLink>
      </nav>

      <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
        <Icon name="logout" />
        <span>Log out</span>
      </button>
    </aside>
  );
};

export default Sidebar;
