import { useState, KeyboardEvent } from 'react'
import './MessageInput.css'

/**
 * MessageInput Component
 * 
 * Handles user input for sending messages.
 * Supports both button click and Enter key to send.
 */

interface MessageInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
}

function MessageInput({ onSendMessage, disabled = false }: MessageInputProps) {
  // State to store the current input value
  const [inputValue, setInputValue] = useState('')

  /**
   * Handle form submission (button click or Enter key)
   */
  const handleSubmit = () => {
    // Don't send if input is empty or disabled
    if (!inputValue.trim() || disabled) {
      return
    }

    // Send the message
    onSendMessage(inputValue.trim())
    
    // Clear the input field
    setInputValue('')
  }

  /**
   * Handle Enter key press
   * Shift+Enter creates a new line, Enter alone sends the message
   */
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault() // Prevent new line
      handleSubmit()
    }
  }

  return (
    <div className="message-input-container">
      <div className="input-wrapper">
        <textarea
          className="message-input"
          placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
        />
        <button
          className="send-button"
          onClick={handleSubmit}
          disabled={disabled || !inputValue.trim()}
          aria-label="Send message"
        >
          {disabled ? '⏳' : '➤'}
        </button>
      </div>
    </div>
  )
}

export default MessageInput

