# Use Node.js with Python pre-installed
FROM node:18-bullseye

# Install Python 3 and pip
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && ln -sf /usr/bin/python3 /usr/bin/python

# Set working directory
WORKDIR /app

# Copy all files
COPY . .

# Install Node.js dependencies for backend
WORKDIR /app/backend
RUN npm install
RUN npm run prisma:generate

# Install Python dependencies for chatbot (CPU-only PyTorch to reduce image size)
WORKDIR /app/Chatbot/backend
RUN pip3 install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && \
    pip3 install --no-cache-dir -r requirements.txt

# Pre-download the AI model during build to avoid timeout on first request
RUN python3 -c "from transformers import AutoTokenizer, AutoModelForCausalLM; \
    AutoTokenizer.from_pretrained('microsoft/DialoGPT-small'); \
    AutoModelForCausalLM.from_pretrained('microsoft/DialoGPT-small'); \
    print('Model pre-downloaded successfully')"

# Go back to backend for running
WORKDIR /app/backend

# Expose port
EXPOSE 8080

# Start the server
CMD ["npm", "start"]

