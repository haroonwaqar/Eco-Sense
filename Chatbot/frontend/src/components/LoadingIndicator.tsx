import './LoadingIndicator.css'

/**
 * LoadingIndicator Component
 * 
 * Shows a visual indicator that the AI is thinking/processing.
 * This gives users feedback that their message is being handled.
 */
function LoadingIndicator() {
  return (
    <div className="message message-ai">
      <div className="message-content">
        <div className="loading-indicator">
          <span className="loading-dot"></span>
          <span className="loading-dot"></span>
          <span className="loading-dot"></span>
        </div>
      </div>
      <div className="message-avatar">🌍</div>
    </div>
  )
}

export default LoadingIndicator

