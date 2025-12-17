#!/bin/bash
# Script to install Python in Railway if not found
# This is a fallback if nixpacks.toml doesn't work

echo "🔍 Checking for Python..."

# Check if Python 3 is already available
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version 2>&1)
    echo "✅ Python already installed: $PYTHON_VERSION"
    exit 0
fi

echo "⚠️  Python not found. Attempting to install..."

# Try to install Python using apt-get (Debian/Ubuntu based)
if command -v apt-get &> /dev/null; then
    echo "📦 Installing Python 3.9 using apt-get..."
    apt-get update -qq
    apt-get install -y python3.9 python3-pip python3.9-venv
    if [ $? -eq 0 ]; then
        echo "✅ Python 3.9 installed successfully"
        # Create symlink if needed
        if [ ! -f /usr/bin/python3 ]; then
            ln -s /usr/bin/python3.9 /usr/bin/python3
        fi
        exit 0
    fi
fi

# Try to install Python using yum (RHEL/CentOS based)
if command -v yum &> /dev/null; then
    echo "📦 Installing Python 3.9 using yum..."
    yum install -y python39 python39-pip
    if [ $? -eq 0 ]; then
        echo "✅ Python 3.9 installed successfully"
        exit 0
    fi
fi

# Try to install Python using apk (Alpine Linux)
if command -v apk &> /dev/null; then
    echo "📦 Installing Python 3.9 using apk..."
    apk add --no-cache python3 py3-pip
    if [ $? -eq 0 ]; then
        echo "✅ Python 3.9 installed successfully"
        exit 0
    fi
fi

echo "❌ Could not install Python automatically"
echo "💡 Please check Railway build logs for errors"
exit 1

