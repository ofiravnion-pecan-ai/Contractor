#!/bin/bash
# Script to clear WhatsApp session folders

echo "Clearing WhatsApp session folders..."
rm -rf .wppconnect-session*
rm -rf .wppconnect-session-*
echo "✅ Session folders cleared!"
echo ""
echo "You can now run the program again:"
echo "  python3.11 create_group.py"

