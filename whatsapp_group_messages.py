"""
WhatsApp Group Messages and Media Retrieval Module

This module provides functionality to fetch and analyze messages and media
from WhatsApp groups using the WPP_Whatsapp library.
"""

import logging
import os
from typing import List, Dict, Any, Optional
from datetime import datetime
import certifi

# Set SSL certificates
os.environ['SSL_CERT_FILE'] = certifi.where()
os.environ['REQUESTS_CA_BUNDLE'] = certifi.where()

logger = logging.getLogger(__name__)


def get_group_messages(
    group_id: str,
    session_name: str = "my_session",
    limit: Optional[int] = None,
    include_media: bool = True
) -> Dict[str, Any]:
    """
    Retrieve messages from a WhatsApp group.
    
    Args:
        group_id: The WhatsApp group ID
        session_name: Session name for WhatsApp connection
        limit: Maximum number of messages to retrieve (None for all)
        include_media: Whether to include media information
        
    Returns:
        Dictionary containing messages and metadata
    """
    try:
        from WPP_Whatsapp import Create
        
        logger.info(f"Connecting to WhatsApp with session: {session_name}")
        
        # Check if session exists
        session_path = f".wppconnect-session-{session_name}"
        session_exists = os.path.exists(session_path)
        
        # Initialize WhatsApp client - don't wait for login if session exists
        wait_for_login = not session_exists
        
        # Build kwargs for Create - try to prevent browser opening if session exists
        create_kwargs = {
            "session": session_name,
            "waitForLogin": wait_for_login,  # Only wait for login if no session exists
            "logQR": wait_for_login  # Only log QR if we're waiting for it
        }
        
        # Try to add headless mode if session exists (prevents browser window)
        # WPP_Whatsapp uses Playwright, which supports headless mode via browser options
        if session_exists:
            try:
                # Try to pass headless via kwargs (if supported)
                create_kwargs["headless"] = True
                logger.info("Attempting to use headless mode to prevent browser opening")
            except Exception as e:
                logger.warning(f"Could not set headless mode: {e}")
        
        creator = Create(**create_kwargs)
        
        if session_exists:
            logger.info("Using existing session - browser should not open")
        else:
            logger.info("Starting WhatsApp client - browser will open for QR code...")
        
        client = creator.start()
        
        # Wait for connection
        import time
        if session_exists:
            # For existing sessions, check quickly - should be connected already
            max_wait = 10  # Short wait for existing sessions
            logger.info("Checking existing session connection (no browser window)...")
        else:
            # For new sessions, wait longer for QR code scan
            max_wait = 180  # Wait up to 3 minutes
            logger.info("Waiting for QR code scan...")
        
        waited = 0
        
        while creator.state != 'CONNECTED' and waited < max_wait:
            time.sleep(1)
            waited += 1
        
        if creator.state != 'CONNECTED':
            if session_exists:
                error_msg = f"Existing session connection failed. State: {creator.state}. The session may be expired."
            else:
                error_msg = f"Failed to connect. State: {creator.state}. Please scan the QR code."
            return {
                "success": False,
                "error": error_msg,
                "messages": []
            }
        
        if session_exists:
            logger.info("✅ Successfully connected using existing session (no browser window opened)!")
        else:
            logger.info("✅ Successfully connected to WhatsApp!")
        
        logger.info(f"Fetching messages from group: {group_id}")
        
        # Get group messages using WPP_Whatsapp API
        try:
            # Ensure group_id is in the correct format (should include @g.us for groups)
            if not group_id.endswith('@g.us'):
                # Try to construct the full group ID
                if '@' not in group_id:
                    group_id = f"{group_id}@g.us"
                logger.info(f"Using group ID: {group_id}")
            
            messages = None
            
            # Try different methods to get messages
            if hasattr(client, 'getAllMessagesInChat'):
                try:
                    logger.info("Trying getAllMessagesInChat method...")
                    messages = client.getAllMessagesInChat(
                        group_id, 
                        includeMe=True, 
                        includeNotifications=False
                    )
                    logger.info(f"getAllMessagesInChat returned {len(messages) if messages else 0} messages")
                except Exception as e:
                    logger.warning(f"getAllMessagesInChat failed: {e}")
                    messages = None
            
            if not messages and hasattr(client, 'getMessages'):
                try:
                    logger.info("Trying getMessages method...")
                    messages = client.getMessages(group_id)
                    logger.info(f"getMessages returned {len(messages) if messages else 0} messages")
                except Exception as e:
                    logger.warning(f"getMessages failed: {e}")
                    messages = None
            
            if not messages and hasattr(client, 'getChatMessages'):
                try:
                    logger.info("Trying getChatMessages method...")
                    messages = client.getChatMessages(group_id)
                    logger.info(f"getChatMessages returned {len(messages) if messages else 0} messages")
                except Exception as e:
                    logger.warning(f"getChatMessages failed: {e}")
                    messages = None
            
            # If still no messages, try to get all chats and find the group
            if not messages:
                try:
                    logger.info("Trying to get all chats and find group...")
                    if hasattr(client, 'getAllChats'):
                        all_chats = client.getAllChats()
                        logger.info(f"Found {len(all_chats) if all_chats else 0} chats")
                        # Find the group chat
                        for chat in (all_chats or []):
                            chat_id = chat.get('id') or chat.get('_serialized') or str(chat)
                            if group_id in str(chat_id) or str(chat_id) in group_id:
                                logger.info(f"Found matching chat: {chat_id}")
                                # Try to get messages from this chat
                                if hasattr(client, 'getAllMessagesInChat'):
                                    messages = client.getAllMessagesInChat(chat_id, includeMe=True, includeNotifications=False)
                                    break
                except Exception as e:
                    logger.warning(f"Failed to get chats: {e}")
            
            # If limit is specified, take only the last N messages
            if limit and messages:
                messages = messages[-limit:] if isinstance(messages, list) else list(messages)[-limit:]
            
            # Process messages
            processed_messages = []
            if not messages:
                logger.warning("No messages returned from group")
            else:
                for msg in messages:
                    # Handle both dict and object types
                    if not isinstance(msg, dict):
                        # Convert to dict if it's an object
                        try:
                            msg = msg.__dict__ if hasattr(msg, '__dict__') else dict(msg)
                        except:
                            msg = {"content": str(msg)}
                    
                    # First check if message has media BEFORE extracting body
                    message_obj = msg.get("message", {})
                    is_media_msg = msg.get("isMedia") or False
                    
                    # Check for various media types
                    if message_obj:
                        media_types = ["imageMessage", "videoMessage", "audioMessage", "documentMessage", "stickerMessage"]
                        for media_type in media_types:
                            if media_type in message_obj:
                                is_media_msg = True
                                break
                    
                    # Extract body - but skip if it's a media message (will be cleared anyway)
                    body = ""
                    if not is_media_msg:
                        body = msg.get("body") or msg.get("content") or msg.get("message", {}).get("conversation") or ""
                    
                    message_data = {
                        "id": msg.get("id") or msg.get("_serialized") or msg.get("key", {}).get("id"),
                        "body": body,  # Empty for media messages
                        "from": msg.get("from") or msg.get("author") or msg.get("key", {}).get("participant") or msg.get("key", {}).get("remoteJid", "").split("@")[0],
                        "timestamp": msg.get("timestamp") or msg.get("t") or msg.get("messageTimestamp"),
                        "type": msg.get("type") or "text",
                        "isMedia": is_media_msg,
                        "isGroupMsg": True,  # We're fetching from a group
                    }
                    
                    # Process media if present
                    if message_obj and is_media_msg:
                        # Check for various media types
                        media_types = ["imageMessage", "videoMessage", "audioMessage", "documentMessage", "stickerMessage"]
                        for media_type in media_types:
                            if media_type in message_obj:
                                message_data["isMedia"] = True
                                message_data["type"] = media_type.replace("Message", "")
                                message_data["body"] = ""  # Ensure body is empty for media messages
                                media_content = message_obj[media_type]
                                
                                if include_media:
                                    message_data["media"] = {
                                        "mimetype": media_content.get("mimetype"),
                                        "filename": media_content.get("fileName") or media_content.get("caption"),
                                        "caption": media_content.get("caption"),
                                        "mediaKey": media_content.get("mediaKey"),
                                        "fileLength": media_content.get("fileLength"),
                                    }
                                    
                                    # Try to download media if available
                                    if hasattr(client, 'downloadMedia'):
                                        try:
                                            logger.info(f"Downloading media for message {message_data['id']}, type: {message_data['type']}")
                                            media_data = client.downloadMedia(msg)
                                            if media_data:
                                                # media_data might be bytes, convert to base64
                                                import base64
                                                if isinstance(media_data, bytes):
                                                    # Convert bytes to base64 string
                                                    media_data = base64.b64encode(media_data).decode('utf-8')
                                                    logger.info(f"Media converted from bytes to base64, length: {len(media_data)}")
                                                elif isinstance(media_data, str):
                                                    # If it's already a string, check if it's base64
                                                    try:
                                                        # Try to decode to verify it's valid base64
                                                        decoded = base64.b64decode(media_data, validate=True)
                                                        # It's already base64, use as is
                                                        logger.info(f"Media is already base64, length: {len(media_data)}")
                                                    except Exception:
                                                        # Not base64, try to encode it
                                                        try:
                                                            media_data = base64.b64encode(media_data.encode('utf-8')).decode('utf-8')
                                                            logger.info(f"Media string encoded to base64, length: {len(media_data)}")
                                                        except Exception as encode_err:
                                                            logger.warning(f"Could not encode media string: {encode_err}")
                                                            media_data = None
                                                
                                                if media_data:
                                                    message_data["media"]["data"] = media_data
                                                    logger.info(f"✅ Media downloaded and encoded successfully, base64 length: {len(media_data)}")
                                                else:
                                                    logger.warning("Media data is None after processing")
                                            else:
                                                logger.warning("downloadMedia returned None or empty")
                                        except Exception as media_err:
                                            logger.warning(f"Could not download media: {media_err}")
                                            import traceback
                                            logger.debug(traceback.format_exc())
                                break
                    
                    # Add contact information if available
                    if message_data["from"]:
                        try:
                            if hasattr(client, 'getContact'):
                                contact = client.getContact(message_data["from"])
                                if contact:
                                    if not isinstance(contact, dict):
                                        contact = contact.__dict__ if hasattr(contact, '__dict__') else dict(contact)
                                    message_data["contact"] = {
                                        "name": contact.get("name") or contact.get("pushname") or contact.get("notify"),
                                        "number": contact.get("id") or contact.get("_serialized") or message_data["from"],
                                    }
                        except Exception as contact_err:
                            logger.debug(f"Could not get contact info: {contact_err}")
                            # Use from number as fallback
                            message_data["contact"] = {
                                "name": message_data["from"],
                                "number": message_data["from"],
                            }
                    
                    processed_messages.append(message_data)
            
            return {
                "success": True,
                "group_id": group_id,
                "message_count": len(processed_messages),
                "messages": processed_messages,
                "retrieved_at": datetime.now().isoformat()
            }
            
        except Exception as msg_error:
            import traceback
            error_trace = traceback.format_exc()
            logger.error(f"Error fetching messages: {msg_error}")
            logger.error(f"Traceback: {error_trace}")
            return {
                "success": False,
                "error": f"Error fetching messages: {str(msg_error)}",
                "messages": [],
                "debug_info": {
                    "group_id_used": group_id,
                    "error_type": type(msg_error).__name__,
                    "traceback": error_trace
                }
            }
        
        finally:
            # Close connection only if we opened it (not for existing sessions)
            # Actually, keep connection open for faster subsequent requests
            # Only close if it's a new session
            if not session_exists:
                try:
                    logger.info("Closing browser connection...")
                    if hasattr(client, 'close'):
                        client.close()
                    elif hasattr(creator, 'close'):
                        creator.close()
                except Exception as close_err:
                    logger.warning(f"Could not close browser: {close_err}")
            else:
                logger.info("Keeping connection open for faster subsequent requests")
                
    except Exception as e:
        error_str = str(e)
        logger.error(f"Error in get_group_messages: {error_str}")
        return {
            "success": False,
            "error": error_str,
            "messages": []
        }


def analyze_group_messages(
    group_id: str,
    session_name: str = "my_session",
    analysis_type: str = "summary"
) -> Dict[str, Any]:
    """
    Analyze messages from a WhatsApp group.
    
    Args:
        group_id: The WhatsApp group ID
        session_name: Session name for WhatsApp connection
        analysis_type: Type of analysis to perform (summary, sentiment, topics, etc.)
        
    Returns:
        Dictionary containing analysis results
    """
    # First get the messages
    messages_data = get_group_messages(group_id, session_name)
    
    if not messages_data["success"]:
        return messages_data
    
    messages = messages_data["messages"]
    
    # Perform analysis based on type
    if analysis_type == "summary":
        return analyze_summary(messages)
    elif analysis_type == "sentiment":
        return analyze_sentiment(messages)
    elif analysis_type == "topics":
        return analyze_topics(messages)
    else:
        return {
            "success": False,
            "error": f"Unknown analysis type: {analysis_type}"
        }


def analyze_summary(messages: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Generate a summary of group messages."""
    total_messages = len(messages)
    text_messages = [m for m in messages if not m.get("isMedia")]
    media_messages = [m for m in messages if m.get("isMedia")]
    
    # Get unique participants
    participants = set()
    for msg in messages:
        from_user = msg.get("from") or msg.get("contact", {}).get("number")
        if from_user:
            participants.add(from_user)
    
    # Get most active participants
    participant_counts = {}
    for msg in messages:
        from_user = msg.get("from") or msg.get("contact", {}).get("number")
        if from_user:
            participant_counts[from_user] = participant_counts.get(from_user, 0) + 1
    
    most_active = sorted(participant_counts.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return {
        "success": True,
        "summary": {
            "total_messages": total_messages,
            "text_messages": len(text_messages),
            "media_messages": len(media_messages),
            "unique_participants": len(participants),
            "most_active_participants": [
                {"participant": p, "message_count": c} 
                for p, c in most_active
            ]
        }
    }


def analyze_sentiment(messages: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Analyze sentiment of messages (placeholder - implement with sentiment analysis library)."""
    # TODO: Implement sentiment analysis using a library like TextBlob or VADER
    return {
        "success": True,
        "sentiment": {
            "note": "Sentiment analysis not yet implemented",
            "message_count": len(messages)
        }
    }


def analyze_topics(messages: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Extract topics from messages (placeholder - implement with topic modeling)."""
    # TODO: Implement topic modeling using libraries like Gensim or scikit-learn
    return {
        "success": True,
        "topics": {
            "note": "Topic analysis not yet implemented",
            "message_count": len(messages)
        }
    }

