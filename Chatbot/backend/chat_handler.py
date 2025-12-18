#!/usr/bin/env python3
"""
Chat Handler - Direct Python script for Node.js integration
This script can be called directly from Node.js without needing a FastAPI server.
It reads the message from stdin and outputs JSON response.
"""

import sys
import json

# #region agent log
def _dbg(msg, data=None, hyp='H2'):
    import time
    print(f"[DBG:{hyp}] {msg} | {json.dumps(data) if data else ''}", file=sys.stderr, flush=True)
# #endregion

_dbg('chat_handler start', {'argv': sys.argv}, 'H2')

try:
    from climate_assistant import ClimateAssistant
    _dbg('import ClimateAssistant success', None, 'H2')
except Exception as e:
    _dbg('import ClimateAssistant FAILED', {'error': str(e)}, 'H2')
    raise

# Initialize the climate assistant (will be loaded once)
# We'll use a global variable to cache it
_assistant = None

def get_assistant():
    """Get or initialize the climate assistant (singleton pattern)"""
    global _assistant
    if _assistant is None:
        _assistant = ClimateAssistant()
    return _assistant

def process_message(message: str):
    """
    Process a chat message and return the response.
    
    Args:
        message: The user's message
        
    Returns:
        dict: Response with 'reply' and optional 'metadata'
    """
    _dbg('process_message start', {'message': message[:50] if message else None}, 'H5')
    try:
        if not message or not message.strip():
            return {
                "error": "Message cannot be empty"
            }
        
        _dbg('getting assistant', None, 'H5')
        assistant = get_assistant()
        _dbg('calling generate_response', None, 'H5')
        result = assistant.generate_response(message.strip())
        _dbg('generate_response done', {'result_type': type(result).__name__}, 'H5')
        
        # Handle different return types
        if isinstance(result, str):
            return {"reply": result}
        elif isinstance(result, dict):
            return {
                "reply": result.get("reply", ""),
                "metadata": result.get("metadata")
            }
        else:
            return {"reply": str(result)}
            
    except Exception as e:
        return {
            "error": f"Error generating reply: {str(e)}"
        }

def main():
    """Main entry point - reads from stdin, writes to stdout"""
    _dbg('main() called', None, 'H3')
    try:
        # Read message from stdin
        input_data = sys.stdin.read()
        _dbg('stdin read', {'len': len(input_data) if input_data else 0}, 'H3')
        
        if not input_data:
            # Try reading from command line argument as fallback
            if len(sys.argv) > 1:
                input_data = sys.argv[1]
            else:
                print(json.dumps({"error": "No message provided"}))
                sys.exit(1)
        
        # Parse JSON input if it's JSON, otherwise treat as plain text
        try:
            data = json.loads(input_data)
            message = data.get("message", input_data)
        except json.JSONDecodeError:
            # If not JSON, treat entire input as message
            message = input_data
        
        # Process the message
        result = process_message(message)
        
        # Output JSON response
        print(json.dumps(result))
        
    except Exception as e:
        error_response = {
            "error": f"Error processing request: {str(e)}"
        }
        print(json.dumps(error_response))
        sys.exit(1)

if __name__ == "__main__":
    main()

