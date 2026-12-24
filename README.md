# AI Presentation Generator

Generate a slide deck from a topic using AI, edit the slides, and download it as a PowerPoint (.pptx) file.

## Features
- Generate slides from a topic, description, audience, tone and slide count
- Edit slide titles, bullets and speaker notes
- Export the presentation as `.pptx`

## Tech Stack
- **Frontend:** React, Vite
- **Backend:** Java 17, Spring Boot, Spring AI, Apache POI
- **AI:** Groq API
- **Database:** MySQL

## Prerequisites
Java 17+, Maven, Node.js, a running MySQL server and a Groq API key.

## Run Locally (PowerShell)

Clone the repository:

```powershell
git clone https://github.com/AyushShingote/AI-Presentation-Generator.git
cd AI-Presentation-Generator
```

Terminal 1: backend (port 8080)

```powershell
cd backend
$env:GROQ_API_KEY="your_key"
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```

The MySQL username defaults to `root`. Set `$env:DB_USERNAME` if yours is different.

Terminal 2: frontend (port 5173)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## API Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/decks/generate` | Generate a deck |
| GET | `/api/decks/{id}` | Get a deck |
| PUT | `/api/decks/{id}/slides/{slideId}` | Update a slide |
| GET | `/api/decks/{id}/export` | Download as PPTX |
