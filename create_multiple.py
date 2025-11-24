#!/usr/bin/env python3
"""
WhatsApp Group Creator - Batch Mode
Create multiple WhatsApp groups in one run

Usage:
    1. Edit this file and add your groups to the 'groups' list below
    2. Run: python3 create_multiple.py
"""

from whatsapp_group_creator import create_whatsapp_group

def create_multiple_groups():
    """Create multiple groups from a list"""
    
    # ============================================================
    # EDIT THIS SECTION: Add your groups here
    # ============================================================
    groups = [
        {
            "name": "Group 1",
            "participants": ["1234567890"]  # Replace with real phone numbers
        },
        {
            "name": "Group 2", 
            "participants": ["0987654321"]  # Replace with real phone numbers
        },
        # Add more groups as needed:
        # {
        #     "name": "Group 3",
        #     "participants": ["1234567890", "0987654321"]
        # },
    ]
    # ============================================================
    
    print("=" * 60)
    print("Creating Multiple WhatsApp Groups")
    print("=" * 60)
    print(f"Total groups to create: {len(groups)}\n")
    
    results = []
    
    for i, group in enumerate(groups, 1):
        print(f"\n[{i}/{len(groups)}] Creating group: '{group['name']}'")
        print(f"   Participants: {group['participants']}")
        print("-" * 60)
        
        result = create_whatsapp_group(
            group_name=group["name"],
            participants=group["participants"],
            session_name="my_session"
        )
        
        results.append({
            "group": group["name"],
            "success": result["success"],
            "result": result
        })
        
        if result["success"]:
            print(f"✅ Success! Group '{group['name']}' created!")
            if result.get("group_id"):
                print(f"   Group ID: {result['group_id']}")
        else:
            print(f"❌ Failed: {result.get('error', 'Unknown error')}")
        
        # Small delay between groups
        import time
        if i < len(groups):
            print("\nWaiting 2 seconds before next group...")
            time.sleep(2)
    
    # Summary
    print("\n" + "=" * 60)
    print("Summary")
    print("=" * 60)
    successful = sum(1 for r in results if r["success"])
    failed = len(results) - successful
    
    print(f"Total groups: {len(results)}")
    print(f"✅ Successful: {successful}")
    print(f"❌ Failed: {failed}")
    
    if failed > 0:
        print("\nFailed groups:")
        for r in results:
            if not r["success"]:
                print(f"  - {r['group']}: {r['result'].get('error', 'Unknown')}")

if __name__ == "__main__":
    try:
        create_multiple_groups()
    except KeyboardInterrupt:
        print("\n\nOperation cancelled by user.")
    except Exception as e:
        print(f"\n\nAn unexpected error occurred: {e}")
        import traceback
        traceback.print_exc()

