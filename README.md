# SmartSort - AI-Powered File Organizer

A voice-controlled file organization system with intelligent natural language processing.

## Features

- 🎤 **Voice Commands**: Natural language voice control with AI interpretation
- 🗂️ **Smart File Organization**: Automatic categorization of files by type
- 🤖 **AI-Powered**: Uses OpenAI GPT for flexible command understanding
- 📁 **File Upload**: Drag & drop interface for file management
- 🔄 **Real-time Processing**: Live feedback and results display

## Project Structure

```
├── backend/          # Python FastAPI server
│   ├── Code/         # Main application code
│   │   ├── main.py   # FastAPI server
│   │   └── voice_handler.py  # AI voice processing
│   └── .env          # Environment variables (not tracked)
├── frontend/         # React TypeScript application
│   ├── src/          # React components
│   │   ├── App.tsx   # Main application
│   │   ├── VoiceRecorder.tsx  # Voice recording component
│   │   └── FileUploader.tsx   # File upload interface
│   └── package.json  # Node.js dependencies
└── README.md         # This file
```

## Setup

### Backend (Python FastAPI)
1. Install dependencies: `pip install -r backend/requirements.txt`
2. Set OpenAI API key in `backend/.env`
3. Start server: `cd backend && python3 Code/main.py`

### Frontend (React)
1. Install dependencies: `cd frontend && npm install`
2. Start development server: `npm start`

## Voice Commands

The system understands natural language variations:
- "sort my files" / "organize these documents" / "clean up folder"
- "find duplicates" / "show me copies" / "duplicate files"
- "search for cats" / "find files about work"
- "undo that" / "reverse last action"
- "roast my organization" / "analyze my files"

## Technology Stack

- **Backend**: Python, FastAPI, OpenAI Whisper, OpenAI GPT
- **Frontend**: React, TypeScript, HTML5 Audio API
- **AI**: OpenAI API for transcription and natural language understanding
