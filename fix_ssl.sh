#!/bin/bash
# Script to fix SSL certificate issues for Python 3.11

echo "Fixing SSL certificates for Python 3.11..."
echo ""

# Method 1: Run the certificate installer
if [ -f "/Applications/Python 3.11/Install Certificates.command" ]; then
    echo "Running Python certificate installer..."
    "/Applications/Python 3.11/Install Certificates.command"
    echo ""
fi

# Method 2: Set environment variables
echo "Setting SSL certificate environment variables..."
export SSL_CERT_FILE=$(python3.11 -m certifi 2>/dev/null)
export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi 2>/dev/null)

if [ -n "$SSL_CERT_FILE" ]; then
    echo "✅ SSL certificates configured: $SSL_CERT_FILE"
    echo ""
    echo "To make this permanent, add to ~/.zshrc:"
    echo "export SSL_CERT_FILE=\$(python3.11 -m certifi)"
    echo "export REQUESTS_CA_BUNDLE=\$(python3.11 -m certifi)"
else
    echo "⚠️  Could not find certifi. Installing..."
    python3.11 -m pip install --upgrade certifi
    export SSL_CERT_FILE=$(python3.11 -m certifi)
    export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)
    echo "✅ SSL certificates configured"
fi

echo ""
echo "Now try running the program again:"
echo "  python3.11 create_group.py"

