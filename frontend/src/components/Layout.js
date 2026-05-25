import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: '仪表盘' },
    { path: '/assessment', label: '拖延评估' },
    { path: '/tasks', label: '任务管理' },
    { path: '/strategy', label: '干预策略' },
    { path: '/statistics', label: '统计分析' }
  ];

  return (
    <div style={styles.container}>
      <nav style={styles.nav}>
        <div style={styles.navHeader}>
          <h2 style={styles.logo}>🎯 拖延干预助手</h2>
        </div>
        <div style={styles.navLinks}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                ...styles.navLink,
                ...(location.pathname === item.path ? styles.activeNavLink : {})
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div style={styles.userSection}>
          <span style={styles.username}>👤 {user?.username}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            退出
          </button>
        </div>
      </nav>
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh'
  },
  nav: {
    width: '240px',
    background: 'rgba(255, 255, 255, 0.95)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
  },
  navHeader: {
    marginBottom: '30px'
  },
  logo: {
    color: '#667eea',
    fontSize: '20px',
    fontWeight: 'bold'
  },
  navLinks: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  navLink: {
    padding: '12px 16px',
    borderRadius: '8px',
    textDecoration: 'none',
    color: '#555',
    transition: 'all 0.3s',
    fontSize: '14px'
  },
  activeNavLink: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontWeight: 'bold'
  },
  userSection: {
    borderTop: '1px solid #eee',
    paddingTop: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  username: {
    color: '#666',
    fontSize: '14px'
  },
  logoutBtn: {
    padding: '10px',
    background: '#f8f9fa',
    border: 'none',
    borderRadius: '8px',
    color: '#666',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background 0.3s'
  },
  main: {
    flex: 1,
    padding: '30px',
    overflowY: 'auto'
  }
};

export default Layout;
