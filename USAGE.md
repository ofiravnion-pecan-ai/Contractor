# Usage Guide

## Quick Start

### Create a Single Group (Interactive)

```bash
python3.11 create_group.py
```

This will prompt you to enter:
- Group name
- Participant phone numbers (one at a time)

### Create Multiple Groups (Batch Mode)

1. **Edit the groups list** in `create_multiple.py`:
   ```python
   groups = [
       {
           "name": "Haifa Team",
           "participants": ["1234567890", "0987654321"]
       },
       {
           "name": "Tel Aviv Team",
           "participants": ["1122334455"]
       },
   ]
   ```

2. **Run the script**:
   ```bash
   python3.11 create_multiple.py
   ```

This will create all groups in sequence automatically!

## Commands Summary

| Command | Purpose |
|--------|---------|
| `python3.11 create_group.py` | Create one group interactively |
| `python3.11 create_multiple.py` | Create multiple groups from list |

## Phone Number Format

- Use international format **WITHOUT** the `+` sign
- Example: `"14155552671"` (US number)
- Example: `"442071234567"` (UK number)

## First Time Setup

1. Set SSL certificates (once per terminal session):
   ```bash
   export SSL_CERT_FILE=$(python3.11 -m certifi)
   export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)
   ```

2. Run the program - you'll need to scan QR code once

3. After that, sessions are saved - no QR code needed!

## Troubleshooting

**Program doesn't exit after creating group:**
- Press `Ctrl + C` to stop
- Updated code should auto-close in future runs

**Want to switch WhatsApp accounts:**
```bash
rm -rf .wppconnect-session-*
python3.11 create_group.py
```

