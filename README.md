# 🎯 PomoVision

A modern Pomodoro timer app with AI-powered focus monitoring using computer vision. Stay focused while working with real-time distraction detection and lo-fi music to boost productivity.

![PomoVision](https://img.shields.io/badge/React-18-blue?logo=react) ![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green?logo=fastapi) ![Python](https://img.shields.io/badge/Python-3.12-yellow?logo=python) ![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-cyan?logo=tailwindcss)

## ✨ Features

### 🕐 Pomodoro Timer

- Customizable work/break durations
- Visual countdown with circular progress
- Session tracking (work → short break → long break cycle)
- Pause, resume, skip, and reset controls

### 👁️ AI Focus Monitoring

- **Face Detection** - Detects when you leave your desk
- **Pose Detection** - Knows if you're sitting or standing
- **Phone Detection** - Alerts when phone is detected (YOLOv8)
- **Gaze Tracking** - Detects if you're looking away from screen

### 🔔 Smart Alerts

- Visual toast notifications for distractions
- Sound alerts for high-severity warnings
- Customizable alert cooldown to prevent spam

### 🎵 Lofi Music Player

- Built-in lofi radio stations (Lofi Girl, Synthwave, Chillhop)
- Add your own YouTube streams/videos
- Volume control & mute
- Background playback (music continues when panel is minimized)
- Custom streams saved to localStorage

## 🛠️ Tech Stack

### Frontend

- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS v4** for styling
- **React Icons** for iconography
- **Axios** for API calls
- **YouTube IFrame API** for music player

### Backend

- **FastAPI** (Python)
- **MediaPipe** for face & pose detection
- **YOLOv8 (Ultralytics)** for phone/object detection
- **OpenCV** for image processing

## 📦 Installation

### Prerequisites

- Node.js 18+
- Python 3.12
- Webcam

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload
```

Backend will be available at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_BASE=http://localhost:8000" > .env

# Run development server
npm run dev
```

Frontend will be available at `http://localhost:5173`

## 🚀 Usage

1. **Start both servers** (backend and frontend)
2. **Allow camera access** when prompted
3. **Click "Start" on the timer** to begin a focus session
4. **Toggle camera** to enable AI monitoring
5. **Open music player** (bottom-right corner) for lo-fi beats

### AI Monitoring States

| Status        | Description                           |
| ------------- | ------------------------------------- |
| 🟢 Focused    | You're actively working               |
| 🟡 Distracted | Looking away or phone detected        |
| 🔴 Away       | Face not detected for extended period |

## 📁 Project Structure

```
podomoro-app/
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Timer.tsx
│   │   │   ├── Controls.tsx
│   │   │   ├── Webcam.tsx
│   │   │   ├── MusicPlayer.tsx
│   │   │   ├── Settings.tsx
│   │   │   └── ...
│   │   ├── hooks/          # Custom hooks
│   │   │   ├── useTimer.ts
│   │   │   ├── useWebcam.ts
│   │   │   └── useVisionAnalysis.ts
│   │   ├── types/          # TypeScript types
│   │   ├── assets/         # Static files
│   │   └── App.tsx
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── services/       # AI detection services
│   │   │   ├── vision_analyzer.py
│   │   │   ├── face_detector.py
│   │   │   ├── pose_detector.py
│   │   │   └── phone_detector.py
│   │   ├── models/         # Pydantic schemas
│   │   └── config.py       # App configuration
│   ├── main.py
│   └── requirements.txt
│
└── README.md
```

## ⚙️ Configuration

### Timer Settings (Frontend)

Adjustable in the Settings modal:

- Work duration (default: 25 min)
- Short break (default: 5 min)
- Long break (default: 15 min)
- Sessions before long break (default: 4)

### Detection Settings (Backend)

Edit `backend/app/config.py`:

```python
FACE_DETECTION_CONFIDENCE = 0.5
POSE_DETECTION_CONFIDENCE = 0.5
PHONE_CONFIDENCE = 0.4
FACE_ABSENT_THRESHOLD = 3.0  # seconds
STANDING_THRESHOLD = 2.0     # seconds
```

## 🎨 UI Design

- **Dark theme** with glassmorphism effects
- **Modern gradients** (purple-pink accent)
- **Responsive design** for various screen sizes
- **Smooth animations** and transitions

## 📄 API Endpoints

| Method | Endpoint       | Description           |
| ------ | -------------- | --------------------- |
| POST   | `/api/analyze` | Analyze webcam frame  |
| POST   | `/api/reset`   | Reset detection state |
| GET    | `/api/health`  | Health check          |

## 🤝 Contributing

Feel free to open issues or submit pull requests!

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

---

Built with ❤️ for productivity enthusiasts
