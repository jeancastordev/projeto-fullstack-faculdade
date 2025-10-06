import React from 'react';

const Message = ({ tipo, children, onClose }) => {
  const getClassName = () => {
    switch (tipo) {
      case 'success':
        return 'message message-success';
      case 'error':
        return 'message message-error';
      case 'warning':
        return 'message message-warning';
      case 'info':
        return 'message message-info';
      default:
        return 'message message-info';
    }
  };

  const getIcon = () => {
    switch (tipo) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className={getClassName()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
          <span>{getIcon()}</span>
          <div>{children}</div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
              color: 'inherit'
            }}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

export default Message;
