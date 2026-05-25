import React from 'react';

const BasePanel = ({ title, icon, children, style = {} }) => {
  return (
    <div className="dashboard-panel" style={{
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      ...style
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '20px',
        paddingBottom: '16px',
        borderBottom: '1px solid #f0f0f0'
      }}>
        {icon && <span style={{ fontSize: '24px' }}>{icon}</span>}
        <h3 style={{
          margin: 0,
          fontSize: '18px',
          fontWeight: 600,
          color: '#1a1a2e'
        }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
};

export default BasePanel;
