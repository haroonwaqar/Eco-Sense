#!/bin/bash
# Root-level script to install Python in Railway
# This can be called during build or startup

echo "🐍 Python Installation Script for Railway"
echo "=========================================="

# Check if Python is already installed
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version 2>&1)
    echo "✅ Python already installed: $PYTHON_VERSION"
    python3 --version
    which python3
    exit 0
fi

echo "⚠️  Python not found. Attempting installation..."

# Detect package manager and install Python
if command -v apt-get &> /dev/null; then
    echo "📦 Detected apt-get (Debian/Ubuntu)"
    echo "Installing Python 3.9..."
    apt-get update -qq && apt-get install -y python3.9 python3-pip python3.9-venv
    if [ $? -eq 0 ]; then
        echo "✅ Python installed successfully"
        python3.9 --version
        # Ensure python3 symlink exists
        if [ ! -f /usr/bin/python3 ]; then
            ln -s /usr/bin/python3.9 /usr/bin/python3
        fi
    fi
elif command -v yum &> /dev/null; then
    echo "📦 Detected yum (RHEL/CentOS)"
    yum install -y python39 python39-pip
elif command -v apk &> /dev/null; then
    echo "📦 Detected apk (Alpine)"
    apk add --no-cache python3 py3-pip
else
    echo "❌ No supported package manager found"
    echo "Available: apt-get, yum, apk"
    exit 1
fi

# Verify installation
if command -v python3 &> /dev/null; then
    echo "✅ Python installation verified:"
    python3 --version
    which python3
else
    echo "❌ Python installation failed"
    exit 1
fi

