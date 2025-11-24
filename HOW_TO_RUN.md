# How to Run - Step by Step

## ✅ SSL Certificates Fixed!

The SSL certificate issue has been resolved. You can now run the program.

## Quick Start

1. **Set SSL environment variables** (run this once per terminal session):
   ```bash
   export SSL_CERT_FILE=$(python3.11 -m certifi)
   export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)
   ```

   Or use the helper script:
   ```bash
   source fix_ssl.sh
   ```

2. **Run the program**:
   ```bash
   python3.11 create_group.py
   ```

## What to Expect

1. **Browser Opens**: A Chromium browser window will open with WhatsApp Web
2. **Wait for QR Code**: It may take 10-20 seconds for the QR code to appear
3. **Scan QR Code**: 
   - Open WhatsApp on your phone
   - Go to: Settings → Linked Devices → Link a Device
   - Scan the QR code shown in the browser
4. **Connection**: The program will wait up to 3 minutes for you to scan
5. **Create Group**: Once connected, it will create your group

## If QR Code Doesn't Appear

- **Wait longer**: Sometimes it takes 20-30 seconds
- **Check browser**: Make sure the browser window is visible (not minimized)
- **Refresh**: The QR code refreshes every ~20 seconds
- **Clear session**: Delete old sessions:
  ```bash
  rm -rf .wppconnect-session*
  ```

## Session Reuse (Recommended!)

**Good news**: Once you scan the QR code the first time, you don't need to scan again!

- **First run**: Scan QR code (one-time setup)
- **Next runs**: Program automatically uses your saved session
- **No QR code needed**: It will connect immediately

You only need to delete sessions if:
- You want to login with a different account
- You're having connection issues
- You want a fresh start

See `SESSION_INFO.md` for more details.

## Troubleshooting

**SSL Errors**: Run `./fix_ssl.sh` or set environment variables as shown above

**QR Code Not Appearing**: 
- Wait 20-30 seconds
- Check browser window is visible
- Try clearing session and restarting

**Connection Timeout**:
- Make sure you scan within 3 minutes
- QR codes expire, but refresh automatically
- Try scanning faster when QR code appears

## Phone Number Format

- Use international format WITHOUT the `+` sign
- Example: `"14155552671"` (US number)
- Example: `"442071234567"` (UK number)

