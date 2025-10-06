import React from 'react';

const Loading = ({ message = 'Carregando...' }) => {
  return (
    <div className="loading">
      <div>
        <div className="spinner"></div>
        <p style={{ marginTop: '1rem', textAlign: 'center', color: '#666' }}>
          {message}
        </p>
      </div>
    </div>
  );
};

export default Loading;
