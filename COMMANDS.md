# Quick Command Reference

## Single Group (Interactive)

```bash
python3.11 create_group.py
```

Prompts you to enter group name and participants one at a time.

## Multiple Groups (Batch Mode)

1. **Edit `create_multiple.py`** - Add your groups to the list
2. **Run:**
   ```bash
   python3.11 create_multiple.py
   ```

Creates all groups automatically in sequence!

## Setup (First Time Only)

```bash
# Set SSL certificates (once per terminal session)
export SSL_CERT_FILE=$(python3.11 -m certifi)
export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)

# Then run your command
python3.11 create_group.py
# or
python3.11 create_multiple.py
```

## File Names Changed

- ✅ `example.py` → `create_group.py` (single group, interactive)
- ✅ `create_multiple.py` (multiple groups, batch mode)

