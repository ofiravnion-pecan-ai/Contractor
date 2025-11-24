#!/usr/bin/env python3
"""
Test script to run the WhatsApp group creator
"""

from whatsapp_group_creator import create_whatsapp_group

print("=" * 60)
print("Testing WhatsApp Group Creator")
print("=" * 60)
print()

# Test with example values
# NOTE: Replace these with real phone numbers in international format
group_name = "Test Group"
participants = ["1234567890"]  # Replace with real phone numbers

print(f"Attempting to create group: '{group_name}'")
print(f"Participants: {participants}")
print()
print("Note: If this is your first time, a browser will open")
print("and you'll need to scan the QR code with WhatsApp.")
print()

try:
    result = create_whatsapp_group(
        group_name=group_name,
        participants=participants,
        session_name="test_session"
    )
    
    print("\n" + "=" * 60)
    print("Result:")
    print("=" * 60)
    
    if result["success"]:
        print(f"✅ Success! Group '{group_name}' created!")
        if result.get("group_id"):
            print(f"   Group ID: {result['group_id']}")
    else:
        print(f"❌ Failed to create group")
        print(f"   Error: {result.get('error', 'Unknown error')}")
        print(f"   Message: {result.get('message', '')}")
        
except KeyboardInterrupt:
    print("\n\nOperation cancelled by user.")
except Exception as e:
    print(f"\n\nAn unexpected error occurred: {e}")
    import traceback
    traceback.print_exc()

