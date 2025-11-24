# Installation Guide

## Python Version Requirement

**Important:** The `WPP_Whatsapp` library requires **Python 3.10 or higher**.

### Check Your Python Version

```bash
python3 --version
```

### If You Have Python 3.9 or Lower

You have two options:

#### Option 1: Upgrade Python (Recommended)

**On macOS using Homebrew:**
```bash
brew install python@3.11
```

Then use `python3.11` instead of `python3`:
```bash
python3.11 -m pip install -r requirements.txt
python3.11 create_group.py
```

**On macOS using pyenv:**
```bash
# Install pyenv if you don't have it
brew install pyenv

# Install Python 3.11
pyenv install 3.11.0

# Use it for this project
pyenv local 3.11.0
```

**Download from python.org:**
Visit https://www.python.org/downloads/ and download Python 3.10 or higher.

#### Option 2: Use an Alternative Library

If you cannot upgrade Python, you may need to use a different WhatsApp API library that supports Python 3.9. However, most modern WhatsApp automation libraries require Python 3.10+.

### Install Dependencies

Once you have Python 3.10+, install the required packages:

```bash
pip3 install -r requirements.txt
```

Or if using a specific Python version:
```bash
python3.11 -m pip install -r requirements.txt
```

## Troubleshooting

### Error: "unsupported operand type(s) for |: 'type' and 'types.GenericAlias'"

This error means you're using Python 3.9 or lower. The `|` union type syntax (e.g., `str | list[str]`) was introduced in Python 3.10.

**Solution:** Upgrade to Python 3.10 or higher.

### Error: "WPP_Whatsapp library not found"

Make sure you've installed the dependencies:
```bash
pip3 install -r requirements.txt
```

### QR Code Not Appearing

- Make sure you have a stable internet connection
- Check that your browser allows pop-ups
- Try running the script again

