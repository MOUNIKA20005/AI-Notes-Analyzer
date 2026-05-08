const LoadingSpinner = ({ fullScreen = false, message = 'Loading...' }) => {
  return (
    <div className={`spinner-shell${fullScreen ? ' spinner-shell--full' : ''}`}>
      <div className="spinner-card">
        <div className="spinner" />
        <p>{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
