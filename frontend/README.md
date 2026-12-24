# SlideGen — AI Presentation Generator (Frontend)

> Create stunning presentations with AI.

React + Vite frontend for **SlideGen**, connecting to a Java Spring Boot backend (Spring AI + Groq + Apache POI).

## Screens

1. **Create Presentation (`/`)** — Prompt form with Topic (required), Description (optional), Audience (optional), Tone (optional, defaults to `Professional`), and Slide Count (required, 3–30, defaults to `10`).
2. **Presentation Editor (`/decks/:id/edit`)** — Displays the generated presentation title and one editable card per slide for updating slide title, bullet points (add/edit/remove), and speaker notes.
3. **Export Presentation (`/decks/:id/export`)** — Displays the presentation title, readiness confirmation, and a `.pptx` download action.

## Setup & Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure the backend URL in `.env` (defaults to `http://localhost:8080`):
   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Backend Endpoints Used

- `POST /api/decks/generate` — Generate a presentation deck from the prompt form
- `GET /api/decks/{id}` — Load a presentation deck and its slides
- `PUT /api/decks/{id}/slides/{slideId}` — Save updates to an individual slide
- `GET /api/decks/{id}/export` — Download the presentation as a `.pptx` file
