"""
Chat Model Module
This module handles loading and using the Hugging Face model for generating chat responses.
Keeping this separate makes it easy to swap models or modify the generation logic.
"""

from transformers import AutoTokenizer, AutoModelForCausalLM
import torch
import sys

class ChatModel:
    """
    Wrapper class for the Hugging Face chat model.
    Manages model loading, tokenization, and response generation.
    """
    
    def __init__(self, model_name: str = "microsoft/DialoGPT-small"):
        """
        Initialize with DialoGPT-small for conversational AI (memory efficient).
        Alternative models you can try:
        - "microsoft/DialoGPT-medium" (better quality, more memory)
        - "microsoft/DialoGPT-large" (best quality, most memory)
        - "distilgpt2" (lightweight, faster)
        """
        """
        Initialize the chat model.
        
        Args:
            model_name: Name of the Hugging Face model to use
        """
        print(f"Loading model: {model_name}...", file=sys.stderr)
        
        # Load the tokenizer (converts text to numbers the model understands)
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        
        # Load the model itself
        # Using torch_dtype=torch.float16 can reduce memory usage if needed
        self.model = AutoModelForCausalLM.from_pretrained(model_name)
        
        # Set model to evaluation mode (not training mode)
        self.model.eval()
        
        # Add padding token if it doesn't exist (some models need this)
        if self.tokenizer.pad_token is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token
        
        # Store conversation history (simple list of messages)
        # In a production app, you'd want to manage this per user/session
        self.conversation_history = []
        
        print("Model loaded successfully!", file=sys.stderr)
    
    def generate_reply(self, user_message: str, max_length: int = 500) -> str:
        """
        Generate a reply to the user's message.
        
        Args:
            user_message: The message from the user
            max_length: Maximum length of the generated response
            
        Returns:
            The generated reply as a string
        """
        # Add user message to conversation history
        self.conversation_history.append(user_message)
        
        # Build the conversation context
        # DialoGPT expects a specific format: previous messages separated by the tokenizer's EOS token
        context = self.tokenizer.eos_token.join(self.conversation_history)
        
        # Tokenize the context (convert text to numbers)
        inputs = self.tokenizer.encode(
            context + self.tokenizer.eos_token,
            return_tensors="pt"  # Return PyTorch tensor
        )
        
        # Generate response
        # We use torch.no_grad() to save memory during inference
        with torch.no_grad():
            # Generate tokens (the model's response)
            outputs = self.model.generate(
                inputs,
                max_length=len(inputs[0]) + max_length,  # Total length including input
                pad_token_id=self.tokenizer.eos_token_id,
                do_sample=True,  # Enable sampling for more varied responses
                top_k=50,  # Top-k sampling for more diverse but relevant responses
                top_p=0.95,  # Nucleus sampling parameter
                temperature=0.7,  # Balanced temperature for natural but focused replies
                repetition_penalty=1.2,  # Prevent repetitive responses
                num_return_sequences=1  # Generate only one response
            )
        
        # Decode the generated tokens back to text
        # We only want the new part (the reply), not the input context
        generated_text = self.tokenizer.decode(
            outputs[0][len(inputs[0]):],  # Skip the input tokens
            skip_special_tokens=True  # Remove special tokens like <EOS>
        )
        
        # Add the generated reply to conversation history
        self.conversation_history.append(generated_text)
        
        # Keep conversation history manageable (last 10 exchanges)
        # This prevents the context from growing too large
        if len(self.conversation_history) > 20:  # 10 user + 10 bot messages
            self.conversation_history = self.conversation_history[-20:]
        
        return generated_text.strip()
    
    def reset_conversation(self):
        """Reset the conversation history"""
        self.conversation_history = []

