/**
 * API Service
 * 
 * This module handles all communication with the FastAPI backend.
 * Keeping API calls in a separate file makes it easy to modify
 * the endpoint URL or add authentication later.
 */

// Backend API URL
// In production, you'd want to use an environment variable
// Use port 8001 to match the dev server we run locally.
const API_URL = 'http://localhost:8001'

/**
 * Send a message to the chat API and get a response
 * 
 * @param message - The user's message to send
 * @returns Promise that resolves to the AI's reply
 * @throws Error if the API request fails
 */
export async function sendMessage(message: string): Promise<string> {
  try {
    // Make POST request to the /chat endpoint
    const response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message,
      }),
    })

    // Check if the response is OK (status 200-299)
    if (!response.ok) {
      // Try to get error message from response
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.detail || `API error: ${response.status} ${response.statusText}`
      )
    }

    // Parse the JSON response
    const data = await response.json()
    
    // Return the reply from the API
    return data.reply

  } catch (error) {
    // Handle network errors or other exceptions
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(
        'Unable to connect to the server. Make sure the backend is running on http://localhost:8001'
      )
    }
    
    // Re-throw other errors
    throw error
  }
}

