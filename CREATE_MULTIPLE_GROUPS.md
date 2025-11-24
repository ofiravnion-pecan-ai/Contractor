# Creating Multiple Groups

## Simple Answer: Just Run It Again!

You **don't need** to restart the terminal or delete sessions. Just run the program again!

## Commands to Create Multiple Groups

### Option 1: Interactive Mode (Recommended)
```bash
python3.11 create_group.py
```
- Enter group name
- Enter participants
- Group created!

**Then run it again for the next group:**
```bash
python3.11 create_group.py
```
- Enter different group name
- Enter different participants
- Another group created!

### Option 2: Using Python Directly
```python
python3.11
```
Then in Python:
```python
from whatsapp_group_creator import create_whatsapp_group

# Create first group
result1 = create_whatsapp_group(
    group_name="Group 1",
    participants=["1234567890"]
)

# Create second group (same session, no restart needed!)
result2 = create_whatsapp_group(
    group_name="Group 2",
    participants=["0987654321"]
)

# Create third group
result3 = create_whatsapp_group(
    group_name="Group 3",
    participants=["1234567890", "0987654321"]
)
```

### Option 3: Create a Script for Multiple Groups
Create a file `create_multiple.py`:
```python
from whatsapp_group_creator import create_whatsapp_group

groups = [
    {"name": "Group 1", "participants": ["1234567890"]},
    {"name": "Group 2", "participants": ["0987654321"]},
    {"name": "Group 3", "participants": ["1234567890", "0987654321"]},
]

for group in groups:
    print(f"\nCreating group: {group['name']}")
    result = create_whatsapp_group(
        group_name=group["name"],
        participants=group["participants"],
        session_name="my_session"
    )
    if result["success"]:
        print(f"✅ Created: {group['name']}")
    else:
        print(f"❌ Failed: {result['error']}")
```

Then run:
```bash
python3.11 create_multiple.py
```

## Important Notes

### SSL Environment Variables
If you set SSL variables at the start of your terminal session, they persist for that session:
```bash
export SSL_CERT_FILE=$(python3.11 -m certifi)
export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)
```

**You only need to set these once per terminal session!**

### Session Reuse
- ✅ Same WhatsApp account = Same session
- ✅ No need to scan QR code again
- ✅ No need to restart terminal
- ✅ Just run the program multiple times

### When You DO Need to Restart

Only restart if:
1. **You closed the terminal** - Need to set SSL variables again
2. **You want a different WhatsApp account** - Delete session first
3. **You're having issues** - Clear session and restart

## Quick Workflow

```bash
# 1. Set SSL variables (once per terminal session)
export SSL_CERT_FILE=$(python3.11 -m certifi)
export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)

# 2. Create first group
python3.11 create_group.py

# 3. Create second group (just run again!)
python3.11 create_group.py

# 4. Create third group (and so on...)
python3.11 create_group.py
```

That's it! No restart needed! 🎉

