import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import LogoMark from './LogoMark';

const titleMap = {
  '/': 'Home',
  '/search': 'Search',
};

const Layout = () => {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const location = useLocation();
  const title = titleMap[location.pathname] || 'LoopSpace';

  return (
    <div className="app-shell">
      <Sidebar onCreatePost={() => setCreateModalOpen(true)} />

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LogoMark size={22} />
            {title}
          </div>
        </div>
        <Outlet context={{ createModalOpen, setCreateModalOpen }} />
      </div>

      <div className="right-rail" />

      <BottomNav onCreatePost={() => setCreateModalOpen(true)} />
    </div>
  );
};

export default Layout;
