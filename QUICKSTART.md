# Quick Start Guide

## Current Situation
- ✅ Code is ready
- ✅ Dependencies listed
- ❌ Need Python 3.10+ (you have Python 3.9.6)

## Steps to Run the Project

### Step 1: Install Python 3.11

**Easiest Method - Download from python.org:**

1. Go to: https://www.python.org/downloads/
2. Click "Download Python 3.11.x" (or 3.12.x)
3. Run the installer
4. **IMPORTANT:** Check the box "Add Python to PATH" during installation
5. Complete the installation

**Verify installation:**
```bash
python3.11 --version
```

### Step 2: Install Dependencies

```bash
python3.11 -m pip install -r requirements.txt
```

### Step 3: Run the Program

**Option A: Interactive mode (recommended for first time):**
```bash
python3.11 create_group.py
```

**Option B: Test mode:**
```bash
python3.11 test_run.py
```

**Option C: Use as a module:**
```python
from whatsapp_group_creator import create_whatsapp_group

result = create_whatsapp_group(
    group_name="My Group",
    participants=["1234567890"]  # Replace with real phone numbers
)
print(result)
```

### Step 4: First-Time Setup

1. When you run the script, a browser window will open
2. A QR code will appear
3. Open WhatsApp on your phone
4. Go to: Settings → Linked Devices → Link a Device
5. Scan the QR code
6. Once connected, the script will create your group

## Troubleshooting

**If `python3.11` command not found:**
- Make sure Python was added to PATH during installation
- Try: `/usr/local/bin/python3.11` or `/Library/Frameworks/Python.framework/Versions/3.11/bin/python3.11`
- Or reinstall Python and check "Add to PATH"

**If you get import errors:**
- Make sure you installed dependencies: `python3.11 -m pip install -r requirements.txt`

**Phone numbers format:**
- Use international format WITHOUT the + sign
- Example: `"14155552671"` for a US number
- Example: `"442071234567"` for a UK number

