# Troubleshooting Guide

## QR Code Issues

### Problem: "Failed to read the QRCode"

This happens when the library can't detect or read the QR code from the browser window.

**Solutions:**

1. **Wait for QR Code to Appear**
   - The QR code may take 10-20 seconds to appear
   - Keep the browser window open and visible
   - Don't close the browser window

2. **Clear Existing Sessions**
   ```bash
   # Delete the session folder
   rm -rf .wppconnect-session
   # Or if using a custom session name
   rm -rf .wppconnect-session-<your_session_name>
   ```

3. **Close Other WhatsApp Web Sessions**
   - Open WhatsApp on your phone
   - Go to: Settings → Linked Devices
   - Close any existing WhatsApp Web sessions
   - Try again

4. **Check Browser Window**
   - Make sure the browser window is visible (not minimized)
   - The QR code should be displayed in the browser
   - If you see WhatsApp Web login page, wait for QR code to appear

5. **Try Different Browser**
   - The code uses Chromium by default
   - You can modify the code to use a different browser

6. **Manual QR Code Scanning**
   - If automatic detection fails, you can manually scan:
   - Look at the browser window for the QR code
   - Open WhatsApp on your phone
   - Go to: Settings → Linked Devices → Link a Device
   - Scan the QR code shown in the browser

## Common Issues

### Browser Window Doesn't Open

- Check if Chromium/Chrome is installed
- Install Playwright browsers: `python3.11 -m playwright install chromium`

### Connection Timeout

- Make sure your phone has internet connection
- Make sure your computer has internet connection
- Try scanning the QR code faster (within 2 minutes)

### "State: OPENING" Forever

- The browser might be stuck
- Close the browser window
- Delete the session folder
- Try again

### Group Creation Fails After Connection

- Make sure phone numbers are in correct format (international, no +)
- Example: `"14155552671"` for US number
- Make sure the numbers are valid WhatsApp numbers
- Make sure you have permission to add those contacts to groups

## Getting Help

If you continue to have issues:

1. Check the error message carefully
2. Look at the logs for more details
3. Try deleting the session folder and starting fresh
4. Make sure all dependencies are installed: `python3.11 -m pip install -r requirements.txt`

