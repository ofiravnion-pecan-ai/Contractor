# How to Install Python 3.11 on macOS

## Method 1: Official Python Installer (Recommended)

1. **Download Python 3.11:**
   - Go to: https://www.python.org/downloads/release/python-3119/
   - Click "macOS 64-bit universal2 installer" (or the appropriate version for your Mac)
   - The file will download (about 50MB)

2. **Install Python:**
   - Open the downloaded `.pkg` file
   - Follow the installation wizard
   - **IMPORTANT:** Check "Add Python to PATH" if the option appears
   - Complete the installation

3. **Verify Installation:**
   ```bash
   python3.11 --version
   ```
   Should show: `Python 3.11.x`

4. **If python3.11 command not found:**
   - Python might be installed but not in PATH
   - Try: `/Library/Frameworks/Python.framework/Versions/3.11/bin/python3.11`
   - Or add it to your PATH in `~/.zshrc`:
     ```bash
     echo 'export PATH="/Library/Frameworks/Python.framework/Versions/3.11/bin:$PATH"' >> ~/.zshrc
     source ~/.zshrc
     ```

## Method 2: Using Homebrew (if you install Homebrew first)

1. Install Homebrew:
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. Install Python 3.11:
   ```bash
   brew install python@3.11
   ```

## After Installation

Once Python 3.11 is installed, run:
```bash
python3.11 -m pip install -r requirements.txt
python3.11 create_group.py
```

