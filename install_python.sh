#!/bin/bash
# Script to install Homebrew and Python 3.11

echo "Installing Homebrew..."
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

echo ""
echo "Adding Homebrew to PATH..."
# For Apple Silicon Macs
if [ -d "/opt/homebrew" ]; then
    echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
    eval "$(/opt/homebrew/bin/brew shellenv)"
# For Intel Macs
elif [ -d "/usr/local" ]; then
    echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zprofile
    eval "$(/usr/local/bin/brew shellenv)"
fi

echo ""
echo "Installing Python 3.11..."
brew install python@3.11

echo ""
echo "Installation complete!"
echo "You can now use: python3.11 -m pip install -r requirements.txt"
echo "Then run: python3.11 create_group.py"

