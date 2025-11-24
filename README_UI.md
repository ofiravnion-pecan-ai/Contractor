# WhatsApp Group Creator - React UI Application

A modern web application for creating WhatsApp groups with a beautiful React UI.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI Components**: shadcn/ui + Tailwind CSS
- **Backend**: NestJS
- **Python Integration**: WhatsApp Group Creator API

## Project Structure

```
Contractor/
├── frontend/          # React frontend application
├── backend/           # NestJS backend API
└── whatsapp_group_creator.py  # Python WhatsApp API
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
npm run start:dev
```

Backend will run on `http://localhost:3000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`

### 3. Python Requirements

Make sure Python 3.11+ is installed and dependencies are installed:

```bash
pip3 install -r requirements.txt
```

Set SSL certificates (once per terminal session):
```bash
export SSL_CERT_FILE=$(python3.11 -m certifi)
export REQUESTS_CA_BUNDLE=$(python3.11 -m certifi)
```

## Usage

1. Open `http://localhost:5173` in your browser
2. Enter group name and participants
3. Click "Add to Queue" to add more groups
4. Click "Create Group(s)" to create all groups

## Features

- ✅ Beautiful, modern UI with shadcn/ui components
- ✅ Create single or multiple groups
- ✅ Add/remove participants dynamically
- ✅ Queue multiple groups before creating
- ✅ Real-time status updates
- ✅ Responsive design

## API Endpoints

- `POST /api/groups/create` - Create a single group
- `POST /api/groups/create-multiple` - Create multiple groups

## Development

### Backend
```bash
cd backend
npm run start:dev    # Development mode with hot reload
```

### Frontend
```bash
cd frontend
npm run dev          # Development server
npm run build        # Production build
```

## Notes

- First time running will require QR code scan
- Sessions are saved automatically
- Make sure backend is running before using frontend

