#!/usr/bin/env python3
"""
WhatsApp Group Creator - Interactive Script

Usage:
    python3 create_group.py
"""

from whatsapp_group_creator import create_whatsapp_group

def main():
    print("=" * 60)
    print("WhatsApp Group Creator - Example")
    print("=" * 60)
    print()
    
    # Get user input
    print("Enter the details for your new WhatsApp group:")
    print()
    
    group_name = input("Group name: ").strip()
    if not group_name:
        print("Error: Group name cannot be empty!")
        return
    
    print("\nEnter participant phone numbers (in international format without +)")
    print("Example: 14155552671 (for US number)")
    print("Press Enter with empty input when done")
    print()
    
    participants = []
    while True:
        phone = input(f"Participant {len(participants) + 1} (or press Enter to finish): ").strip()
        if not phone:
            break
        if phone:
            participants.append(phone)
    
    if not participants:
        print("Error: At least one participant is required!")
        return
    
    print(f"\nCreating group '{group_name}' with {len(participants)} participant(s)...")
    print("Note: If this is your first time, you'll need to scan the QR code that appears.")
    print()
    
    # Create the group
    result = create_whatsapp_group(
        group_name=group_name,
        participants=participants,
        session_name="my_session"
    )
    
    # Display results
    print("\n" + "=" * 60)
    print("Result:")
    print("=" * 60)
    
    if result["success"]:
        print(f"✅ Success! Group '{group_name}' created successfully!")
        if result.get("group_id"):
            print(f"   Group ID: {result['group_id']}")
    else:
        print(f"❌ Failed to create group")
        print(f"   Error: {result.get('error', 'Unknown error')}")
        print(f"   Message: {result.get('message', '')}")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nOperation cancelled by user.")
    except Exception as e:
        print(f"\n\nAn unexpected error occurred: {e}")

