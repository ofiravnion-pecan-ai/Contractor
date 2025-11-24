"""
WhatsApp Group Creator using WhatsApp API

This module provides functionality to create WhatsApp groups programmatically.
"""

from typing import List, Optional, Dict, Any
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def create_whatsapp_group(
    group_name: str,
    participants: List[str],
    session_name: str = "default_session"
) -> Dict[str, Any]:
    """
    Create a WhatsApp group using WhatsApp API.
    
    Args:
        group_name (str): Name of the group to create
        participants (List[str]): List of participant phone numbers in international format
                                  (e.g., ["1234567890", "0987654321"])
        session_name (str): Session name for the WhatsApp client (default: "default_session")
    
    Returns:
        Dict[str, Any]: Dictionary containing:
            - success (bool): Whether the group was created successfully
            - group_id (str): ID of the created group (if successful)
            - message (str): Status message
            - error (str): Error message (if failed)
    
    Example:
        >>> result = create_whatsapp_group(
        ...     group_name="My New Group",
        ...     participants=["1234567890", "0987654321"]
        ... )
        >>> print(result)
    """
    try:
        # Fix SSL certificate issues on macOS
        import ssl
        import certifi
        import os
        
        # Set SSL certificate path for aiohttp
        os.environ['SSL_CERT_FILE'] = certifi.where()
        os.environ['REQUESTS_CA_BUNDLE'] = certifi.where()
        
        # Check Python version - WPP_Whatsapp requires Python 3.10+
        import sys
        if sys.version_info < (3, 10):
            error_msg = (
                f"WPP_Whatsapp requires Python 3.10+, but you have Python {sys.version_info.major}.{sys.version_info.minor}. "
                "Please upgrade Python or use an alternative library."
            )
            logger.error(error_msg)
            return {
                "success": False,
                "group_id": None,
                "message": error_msg,
                "error": error_msg
            }
        
        # Import WPP_Whatsapp library
        from WPP_Whatsapp import Create
        
        logger.info(f"Initializing WhatsApp client with session: {session_name}")
        
        # Check if session already exists
        import os
        session_path = f".wppconnect-session-{session_name}"
        session_exists = os.path.exists(session_path)
        
        if session_exists:
            print("\n" + "="*60)
            print("📱 Using existing WhatsApp session")
            print("="*60)
            print("You're already logged in! The program will use your existing session.")
            print("If you want to login with a different account, delete the session:")
            print(f"  rm -rf {session_path}")
            print("="*60 + "\n")
        else:
            # Print instructions before starting (first time setup)
            print("\n" + "="*60)
            print("IMPORTANT: WhatsApp Web Setup (First Time)")
            print("="*60)
            print("1. A browser window will open with WhatsApp Web")
            print("2. Wait for the QR code to appear (may take 10-20 seconds)")
            print("3. Open WhatsApp on your phone")
            print("4. Go to: Settings → Linked Devices → Link a Device")
            print("5. Scan the QR code shown in the browser")
            print("6. Wait for connection to be established")
            print("\n💡 After this, you won't need to scan again!")
            print("="*60 + "\n")
        
        # Initialize the WhatsApp client
        # If session exists, don't wait for login (reuse existing session)
        # If no session, wait for QR code scan
        wait_for_login = not session_exists
        
        creator = Create(
            session=session_name,
            waitForLogin=wait_for_login,  # Only wait for login if no session exists
            logQR=wait_for_login  # Only log QR if we're waiting for it
        )
        
        if session_exists:
            logger.info("Using existing session - no browser window needed")
        else:
            logger.info("Starting WhatsApp client - browser will open for QR code...")
        
        try:
            client = creator.start()
            if session_exists:
                logger.info("Connected using existing session")
            else:
                logger.info("Browser started. Waiting for QR code scan...")
        except Exception as qr_error:
            error_str = str(qr_error)
            if "SSL" in error_str or "CERTIFICATE" in error_str or "certificate verify failed" in error_str:
                error_msg = (
                    "SSL Certificate Error detected.\n\n"
                    "To fix this, run:\n"
                    '"/Applications/Python 3.11/Install Certificates.command"\n\n'
                    "Or set SSL certificate environment variables:\n"
                    "export SSL_CERT_FILE=$(python3.11 -m certifi)\n"
                    "export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)\n\n"
                    f"Original error: {error_str}"
                )
            elif "QRCode" in error_str or "QR" in error_str or "Failed to read" in error_str:
                error_msg = (
                    "Failed to read QR code from browser.\n\n"
                    "Troubleshooting steps:\n"
                    "1. Make sure the browser window opened and is visible\n"
                    "2. Wait 10-20 seconds for QR code to appear\n"
                    "3. Check if QR code is visible in the browser window\n"
                    "4. Close any existing WhatsApp Web sessions on your phone\n"
                    "5. Delete session folder and try again:\n"
                    f"   rm -rf .wppconnect-session-{session_name}\n"
                    f"\nOriginal error: {error_str}"
                )
            else:
                error_msg = f"Failed to start WhatsApp client: {error_str}"
            logger.error(error_msg)
            print(f"\n❌ ERROR: {error_msg}\n")
            return {
                "success": False,
                "group_id": None,
                "message": error_msg,
                "error": error_str
            }
        
        # Check connection status
        logger.info(f"Initial connection status: {creator.state}")
        
        # If session exists, check connection quickly (should be instant, no browser)
        # If no session, wait for QR code scan (browser will open)
        import time
        
        if session_exists:
            # For existing sessions, check quickly - should be connected already
            # No browser window should open
            max_wait = 10  # Short wait for existing sessions
            check_interval = 1
            logger.info("Checking existing session connection (no browser window)...")
        else:
            # For new sessions, wait longer for QR code scan
            max_wait = 180  # Wait up to 3 minutes
            check_interval = 2
            print("\n⏳ Waiting for WhatsApp connection...")
            print("   (Browser window opened - scan QR code with WhatsApp on your phone)\n")
        
        waited = 0
        
        while creator.state != 'CONNECTED' and waited < max_wait:
            state = creator.state
            
            if session_exists:
                # For existing sessions, just log state (no browser, should be quick)
                logger.info(f"Connection state: {state} ({waited}s)")
                if state == 'CONNECTED':
                    break
            else:
                # For new sessions, show detailed status (browser is open)
                if state == 'OPENING':
                    print(f"   Browser opening... ({waited}s)")
                elif state == 'QRCODE':
                    print(f"   ✅ QR CODE DETECTED! Please scan it now! ({waited}s)")
                    print("   → Open WhatsApp → Settings → Linked Devices → Link a Device")
                elif state == 'PAIRING':
                    print(f"   Pairing with phone... ({waited}s)")
                elif state == 'UNPAIRED' or state == 'UNPAIRED_IDLE':
                    print(f"   Waiting for QR code... ({waited}s)")
                elif state == 'CONNECTING':
                    print(f"   Connecting... ({waited}s)")
                else:
                    print(f"   State: {state} ({waited}s)")
            
            time.sleep(check_interval)
            waited += check_interval
        
        final_state = creator.state
        logger.info(f"Final connection status: {final_state}")
        
        if final_state != 'CONNECTED':
            if session_exists:
                error_msg = (
                    f"❌ Existing session connection failed. State: {final_state}\n\n"
                    "The session may be expired or invalid.\n\n"
                    "Try:\n"
                    f"1. Delete session: rm -rf .wppconnect-session-{session_name}\n"
                    "2. Run again to create a new session (will require QR code scan)"
                )
            else:
                error_msg = (
                    f"❌ Connection failed. Final state: {final_state}\n\n"
                    "Possible reasons:\n"
                    "1. QR code wasn't scanned within 3 minutes\n"
                    "2. QR code expired (they refresh every ~20 seconds)\n"
                    "3. Browser window closed or minimized\n"
                    "4. WhatsApp Web session already exists\n\n"
                    "Try:\n"
                    f"1. Delete session: rm -rf .wppconnect-session-{session_name}\n"
                    "2. Close all WhatsApp Web sessions on your phone\n"
                    "3. Run the program again\n"
                    "4. Scan the QR code quickly when it appears"
                )
            logger.error(error_msg)
            print(f"\n{error_msg}\n")
            return {
                "success": False,
                "group_id": None,
                "message": error_msg,
                "error": f"Connection timeout. State: {final_state}"
            }
        
        if session_exists:
            logger.info("✅ Successfully connected using existing session (no browser window opened)!")
        else:
            logger.info("✅ Successfully connected to WhatsApp!")
            print("\n✅ Connected to WhatsApp! Proceeding to create group...\n")
        
        logger.info(f"Creating group '{group_name}' with {len(participants)} participants")
        
        # Validate participants list
        if not participants or len(participants) == 0:
            error_msg = "At least one participant is required to create a group"
            logger.error(error_msg)
            return {
                "success": False,
                "group_id": None,
                "message": error_msg,
                "error": error_msg
            }
        
        # Create the group
        logger.info(f"Creating group '{group_name}' with {len(participants)} participants")
        
        try:
            result = client.createGroup(group_name, participants)
            # Log the raw result to understand its structure
            logger.info(f"Raw createGroup result type: {type(result)}")
            logger.info(f"Raw createGroup result: {result}")
            if isinstance(result, dict):
                logger.info(f"Result keys: {list(result.keys())}")
                logger.info(f"Full result dict: {result}")
            elif hasattr(result, '__dict__'):
                logger.info(f"Result attributes: {dir(result)}")
                logger.info(f"Result __dict__: {result.__dict__}")
            elif hasattr(result, '__str__'):
                logger.info(f"Result string representation: {str(result)}")
        except Exception as create_error:
            error_str = str(create_error)
            logger.error(f"Error creating group: {error_str}")
            
            # Check for common errors
            if "Participant not exists" in error_str or "not exists" in error_str:
                error_msg = (
                    f"Failed to create group: One or more participants are not in your WhatsApp contacts.\n\n"
                    f"Participants provided: {', '.join(participants)}\n\n"
                    "To fix this:\n"
                    "1. Make sure the phone numbers are correct\n"
                    "2. The participants must be in your WhatsApp contacts\n"
                    "3. Use international format without + (e.g., 972502997120)\n"
                    "4. Make sure you have saved these numbers in your phone's contacts"
                )
            elif "not found" in error_str.lower():
                error_msg = (
                    f"Failed to create group: Could not find one or more participants.\n\n"
                    "Make sure:\n"
                    "1. Phone numbers are correct and in international format\n"
                    "2. Participants are saved in your WhatsApp contacts\n"
                    "3. Participants have WhatsApp accounts"
                )
            else:
                error_msg = f"Failed to create group: {error_str}"
            
            return {
                "success": False,
                "group_id": None,
                "message": error_msg,
                "error": error_str
            }
        
        # Close the browser/client connection after creating group
        try:
            logger.info("Closing browser connection...")
            if hasattr(client, 'close'):
                client.close()
            elif hasattr(creator, 'close'):
                creator.close()
            # Also try to close the browser
            if hasattr(creator, 'ThreadsafeBrowser') and creator.ThreadsafeBrowser:
                if hasattr(creator.ThreadsafeBrowser, 'close'):
                    creator.ThreadsafeBrowser.close()
        except Exception as close_error:
            logger.warning(f"Could not close browser cleanly: {close_error}")
            # Not critical, continue
        
        if result:
            logger.info(f"Group '{group_name}' created successfully!")
            
            # Extract group ID from result - handle different response formats
            group_id = None
            if isinstance(result, dict):
                # Try different possible keys
                group_id = result.get("id") or result.get("group_id") or result.get("gid") or result.get("_serialized")
                # If still None, check if there's a nested structure
                if not group_id:
                    # Check for common WhatsApp ID structures
                    if "group" in result and isinstance(result["group"], dict):
                        group_id = result["group"].get("id") or result["group"].get("_serialized")
            elif hasattr(result, '_serialized'):
                # If result is an object with _serialized attribute
                group_id = result._serialized
            elif hasattr(result, 'id'):
                # If result is an object with id attribute
                group_id = result.id
            elif result:
                # Convert to string as last resort
                group_id = str(result)
            
            # If group_id is still an object, try to extract _serialized or convert to string
            if group_id and isinstance(group_id, dict):
                group_id = group_id.get("_serialized") or group_id.get("id") or str(group_id)
            elif group_id and not isinstance(group_id, str):
                group_id = str(group_id)
            
            # Log the result for debugging
            logger.info(f"Group creation result type: {type(result)}")
            logger.info(f"Group creation result: {result}")
            logger.info(f"Extracted group_id: {group_id} (type: {type(group_id)})")
            
            return {
                "success": True,
                "group_id": group_id,
                "message": f"Group '{group_name}' created successfully",
                "error": None,
                "raw_result": str(result) if not isinstance(result, dict) else result
            }
        else:
            error_msg = "Failed to create group. Unknown error occurred."
            logger.error(error_msg)
            return {
                "success": False,
                "group_id": None,
                "message": error_msg,
                "error": error_msg
            }
            
    except ImportError:
        error_msg = (
            "WPP_Whatsapp library not found. "
            "Please install it using: pip install WPP-Whatsapp -U"
        )
        logger.error(error_msg)
        return {
            "success": False,
            "group_id": None,
            "message": error_msg,
            "error": error_msg
        }
    except Exception as e:
        error_msg = f"An error occurred while creating the group: {str(e)}"
        logger.error(error_msg, exc_info=True)
        return {
            "success": False,
            "group_id": None,
            "message": error_msg,
            "error": str(e)
        }


def create_whatsapp_group_with_wasapi(
    group_name: str,
    participants: List[str],
    api_key: Optional[str] = None,
    api_url: Optional[str] = None
) -> Dict[str, Any]:
    """
    Create a WhatsApp group using WASAPI (WhatsApp API).
    
    This is a generic implementation that can be adapted for different WASAPI libraries.
    
    Args:
        group_name (str): Name of the group to create
        participants (List[str]): List of participant phone numbers or IDs
        api_key (Optional[str]): API key for authentication (if required)
        api_url (Optional[str]): Base URL for the API (if required)
    
    Returns:
        Dict[str, Any]: Dictionary containing:
            - success (bool): Whether the group was created successfully
            - group_id (str): ID of the created group (if successful)
            - message (str): Status message
            - error (str): Error message (if failed)
    
    Example:
        >>> result = create_whatsapp_group_with_wasapi(
        ...     group_name="My New Group",
        ...     participants=["1234567890", "0987654321"],
        ...     api_key="your_api_key"
        ... )
    """
    try:
        # This is a template function - adapt based on your specific WASAPI library
        # Example implementation structure:
        
        import requests
        
        # Validate inputs
        if not group_name or not group_name.strip():
            raise ValueError("Group name cannot be empty")
        
        if not participants or len(participants) == 0:
            raise ValueError("At least one participant is required")
        
        # Example API call structure (adapt to your WASAPI implementation)
        # This is a placeholder - replace with actual WASAPI library calls
        payload = {
            "name": group_name,
            "participants": participants
        }
        
        headers = {}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        
        # Placeholder for actual API call
        # response = requests.post(f"{api_url}/groups", json=payload, headers=headers)
        
        logger.warning(
            "This is a template function. "
            "Please adapt it to your specific WASAPI library implementation."
        )
        
        return {
            "success": False,
            "group_id": None,
            "message": "Template function - needs implementation",
            "error": "Please implement this function with your specific WASAPI library"
        }
        
    except Exception as e:
        error_msg = f"An error occurred while creating the group: {str(e)}"
        logger.error(error_msg, exc_info=True)
        return {
            "success": False,
            "group_id": None,
            "message": error_msg,
            "error": str(e)
        }


if __name__ == "__main__":
    # Example usage
    print("WhatsApp Group Creator")
    print("=" * 50)
    
    # Example 1: Using WPP_Whatsapp
    print("\nExample 1: Using WPP_Whatsapp")
    result = create_whatsapp_group(
        group_name="Test Group",
        participants=["1234567890", "0987654321"],
        session_name="my_session"
    )
    print(f"Result: {result}")
    
    # Example 2: Using WASAPI template
    print("\nExample 2: Using WASAPI template")
    result2 = create_whatsapp_group_with_wasapi(
        group_name="Test Group 2",
        participants=["1234567890", "0987654321"],
        api_key="your_api_key_here"
    )
    print(f"Result: {result2}")

