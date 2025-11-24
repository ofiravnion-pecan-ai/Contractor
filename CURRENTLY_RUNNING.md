# What to Do While Program is Running

## If Program is Currently Running

### Scenario 1: Program is Waiting for Input (Interactive Mode)

If you see prompts like:
```
Group name: 
Participant 1: 
```

**Just enter the details:**
1. Enter the group name
2. Enter participant phone numbers
3. Press Enter when done
4. Program will create the group and **exit**
5. Then run it again: `python3.11 create_group.py`

### Scenario 2: Program is Waiting for QR Code Scan

If you see:
```
Waiting for QR code...
QR CODE DETECTED! Please scan it now!
```

**Do this:**
1. Scan the QR code with your phone
2. Wait for "✅ Connected to WhatsApp!"
3. Program will create the group and **exit**
4. Then run it again: `python3.11 create_group.py`

### Scenario 3: Program is Stuck or Taking Too Long

**Stop it and restart:**
1. Press `Ctrl + C` to stop the program
2. Run it again: `python3.11 create_group.py`

### Scenario 4: Program Finished Successfully

If you see:
```
✅ Success! Group '...' created successfully!
```

**The program has exited. Just run it again:**
```bash
python3.11 create_group.py
```

## Quick Reference

**After program finishes (creates group):**
- Program exits automatically
- Just run: `python3.11 create_group.py` again
- No need to restart terminal
- Session is saved, so no QR code needed

**If program is stuck:**
- Press `Ctrl + C` to stop
- Run again: `python3.11 create_group.py`

**To create multiple groups quickly:**
- Let first group finish
- Run program again immediately
- Repeat as needed

