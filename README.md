# WhatsApp Group Creator

This project provides Python functions to create WhatsApp groups programmatically.

## Installation

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Or install directly:

```bash
pip install WPP-Whatsapp -U
```

## Usage

### Using WPP_Whatsapp Library

```python
from whatsapp_group_creator import create_whatsapp_group

# Create a new WhatsApp group
result = create_whatsapp_group(
    group_name="My New Group",
    participants=["1234567890", "0987654321"],  # Phone numbers in international format
    session_name="my_session"
)

if result["success"]:
    print(f"Group created successfully! Group ID: {result['group_id']}")
else:
    print(f"Error: {result['error']}")
```

### First Time Setup

1. Run the script - it will open a browser window
2. Scan the WhatsApp QR code with your phone
3. Once connected, you can create groups programmatically

## Function Details

### `create_whatsapp_group(group_name, participants, session_name)`

Creates a WhatsApp group using the WPP_Whatsapp library.

**Parameters:**
- `group_name` (str): Name of the group to create
- `participants` (List[str]): List of participant phone numbers in international format
- `session_name` (str): Session name for the WhatsApp client (optional, default: "default_session")

**Returns:**
- Dictionary with `success`, `group_id`, `message`, and `error` keys

### `create_whatsapp_group_with_wasapi(group_name, participants, api_key, api_url)`

Template function for WASAPI implementation. Adapt this function based on your specific WASAPI library.

## Important Notes

- **WhatsApp Terms of Service**: Ensure your usage complies with WhatsApp's terms of service
- **Phone Numbers**: Use international format without + sign (e.g., "14155552671" for US numbers)
- **Authentication**: First run requires QR code scanning to authenticate
- **Session Management**: Sessions are saved locally for subsequent runs

## Requirements

- **Python 3.10+** (required - WPP_Whatsapp library uses Python 3.10+ syntax)
- WPP-Whatsapp library
- Active internet connection
- WhatsApp account

**Note:** If you have Python 3.9 or lower, you'll need to upgrade. See `INSTALL.md` for detailed instructions.

