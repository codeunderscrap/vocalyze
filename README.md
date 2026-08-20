# Vocalyze

A real-time, AI-powered live voice translation web app built with React, Vite, and modern SaaS aesthetics.

## Features
- Real-time speech-to-text using **Groq Whisper-large-v3**.
- High accuracy Indic language translation using **Bharat Router (gpt-oss-120b)**.
- Native Text-to-Speech playback for translated audio.
- Installable PWA for Windows, iOS, and Android.
- Mobile-first, glassmorphism UI.

## Setup
1. Clone the repository
2. Run `npm install`
3. Add a `.env` file with `VITE_GROQ_API_KEY` and `VITE_BHARAT_ROUTER_API_KEY`
4. Run `npm run dev`
