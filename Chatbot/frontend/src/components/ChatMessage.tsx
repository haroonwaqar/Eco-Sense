import './ChatMessage.css'

/**
 * ChatMessage Component
 * 
 * Displays a single message in the chat, either from the user or the AI.
 * Different styling is applied based on the message role.
 */

interface ChatMessageProps {
  role: 'user' | 'ai'
  content: string
}

function ChatMessage({ role, content }: ChatMessageProps) {
  // Format message content - preserve line breaks and format weather/climate data
  const formatContent = (text: string) => {
    // Split by newlines and create paragraphs
    const lines = text.split('\n');
    return lines.map((line, index) => {
      // Check if line looks like a weather/climate data line (starts with emoji or special char)
      if (line.trim().match(/^[🌤️🌡️☁️💧💨👁️📍🍂🌍⚠️💡🧥🌧️]/)) {
        return <p key={index} className="data-line">{line}</p>;
      }
      // Regular paragraph
      return line.trim() ? <p key={index}>{line}</p> : <br key={index} />;
    });
  };

  return (
    <div className={`message message-${role}`}>
      <div className="message-content">
        {/* Display the message text with formatting */}
        {formatContent(content)}
      </div>
      {/* Optional: Add avatar or icon */}
      <div className="message-avatar">
        {role === 'user' ? '👤' : '🌍'}
      </div>
    </div>
  )
}

export default ChatMessage

