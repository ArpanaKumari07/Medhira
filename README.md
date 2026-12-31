# Medhira

AI-powered smart study assistant that transforms documents into flashcards, quizzes, summaries, analytics, contextual AI chat, and interactive annotations.

---
## Demo Video Link

https://drive.google.com/drive/folders/1IjAOpEf44leN7mAiYfHOyD-Jay1y_Im6?usp=drive_link

---
## Problem Statement

Students often work with large PDFs, lecture notes, and other study materials that are difficult to organize and revise efficiently. Creating flashcards and practice questions manually is time-consuming, while traditional study methods provide limited insights into learning progress and areas that need improvement.

Students also lack a centralized platform where they can manage study materials, practice concepts, interact with AI for clarification, and monitor their performance.

Medhira addresses these challenges by converting static study materials into structured, interactive, and personalized learning experiences.

---

## Overview

Medhira is a full-stack AI learning platform that helps students study smarter by converting raw study material into structured, interactive learning tools.

Users can upload documents and instantly generate:
- Flashcards
- Quizzes
- Summaries
- AI-powered chat responses
- Performance analytics dashboard
- Cheat sheets
- Study plans
- Interactive PDF annotations

---

## Screenshots

| Light | Dark |
|---|---|
| ![Landing page, light theme](docs/screenshots/landing-light.png) | ![Landing page, dark theme](docs/screenshots/landing-dark.png) |
| ![Dashboard, light theme](docs/screenshots/dashboard-light.png) | ![Dashboard, dark theme](docs/screenshots/dashboard-dark.png) |

The dashboard shows sample data.

---

## Features

### 🔐 Authentication & User Management
- JWT-based authentication
- Login / Register
- Google sign-in (optional)
- Protected routes
- Profile management
- Profile image upload
- Password update functionality

---

### 📄 Document Processing
- Upload PDF documents (single + multiple upload support)
- Editable document titles before upload
- Duplicate document name prevention (frontend validation)
- Automatic text extraction
- Intelligent chunking
- Cloudinary storage, or local storage when Cloudinary is not set up
- Document status tracking

---

### 🧠 AI Features (Gemini Powered)
- AI flashcard generation
- AI quiz generation (MCQs)
- AI summaries (structured)
- Context-aware chat with documents
- Persistent chat history

---

### 🃏 Flashcards
- Auto-generated flashcards
- Difficulty tagging
- Star / unstar
- Review tracking
- Centralized flashcard manager (across all documents)

---

### 📝 Quizzes
- Multiple-choice questions
- Score calculation
- Attempt tracking
- Result storage
- Performance-based analytics
- Centralized flashcard & quiz manager (across all documents)

---

### 📜 Cheat Sheets
- Five modes: exam revision, interview prep, beginner friendly, one-page and visual learning
- Three compression levels
- Export to PDF or Markdown

---

### 🗓️ Study Planner
- Week-by-week study plan generated from a syllabus or document
- Progress tracking per week
- Chat with AI to adjust the plan

---

### 👥 Community
- Posts with images and files
- Likes, comments and reposts
- Shareable post links
- Notifications

---

### 🖊️ PDF Annotation System
- Draw on PDFs (pen tool)
- Highlighter tool
- Eraser functionality
- Undo / Redo support
- Color selection & stroke control
- Collapsible annotation toolbar
- Save annotations (persisted per document)

---

### 📊 Analytics Dashboard
- User-specific analytics (NOT global)
- Study activity (last 30 days)
- Quiz performance tracking
- Flashcard mastery (donut chart)
- Weekly consistency graph
- Feature usage insights

---

### 🎨 UI/UX
- Fully responsive
- Light and dark themes, with a switch in the header
- Recharts-powered analytics
- Clean SaaS-style dashboard layout
- Interactive modals & smooth transitions

---

## 🛠 Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Multer (file upload)
- Cloudinary (media storage)
- Google Gemini AI
- Google Auth Library (Google sign-in)

---

### Frontend
- React.js (Vite)
- Tailwind CSS
- React Router
- Context API
- Recharts (analytics)
- React Hot Toast
- Lucide Icons
- React PDF and React Konva (PDF viewer and annotations)

---

### AI Model
- gemini-3.5-flash-lite (override with `GEMINI_MODEL`)

---

## 📁 Project Structure
```
Medhira
├── backend
│   ├── config          Database, Cloudinary and upload settings
│   ├── controllers     Request handlers
│   ├── middleware      Authentication, validation, uploads, errors
│   ├── models          Mongoose models
│   ├── routes          API routes
│   ├── scripts         Local development database
│   ├── utils           PDF parsing, storage and AI helpers
│   │   └── ai          Gemini models, prompts, queue and limits
│   └── server.js
│
├── frontend/medhira
│   ├── public
│   └── src
│       ├── components  UI, grouped by feature
│       ├── context     Login state
│       ├── pages       One folder per screen
│       ├── services    API calls
│       └── utils
│
└── docs/screenshots
```

---

## ⚙️ Environment Variables

### 📦 Backend `.env`
```
PORT=8000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

NODE_ENV=development

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

MAX_FILE_SIZE=10485760

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GOOGLE_CLIENT_ID=your_google_client_id
```

---

### 🌐 Frontend `.env`
```
VITE_API_BASE_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

### 🔑 Google sign-in (optional)

1. In Google Cloud, create an OAuth client of type **Web application**.
2. Under **Authorised JavaScript origins**, add `http://localhost` and `http://localhost:5173`.
3. Leave **Authorised redirect URIs** empty.
4. Put the same client ID in both `.env` files. No client secret is needed.

---

## 🧪 Running Locally

Copy `.env.example` to `.env` in both `backend` and `frontend/medhira`, then fill in the keys.
Only `GEMINI_API_KEY` is needed for AI features; Cloudinary and Google sign-in are optional.

### Backend
```
cd backend
npm install
npm run dev
```

No Atlas database? Keep the default `MONGO_URI` and run `npm run db` in a separate terminal first.

---

### Frontend
```
cd frontend/medhira
npm install
npm run dev
```

Then open http://localhost:5173.

---

## 🔮 Future Improvements

- Spaced repetition algorithm
- AI study recommendations
- Real-time collaboration
- Advanced analytics (AI insights)
- Mobile app

---

## 📄 License

This project is for educational and development purposes.

