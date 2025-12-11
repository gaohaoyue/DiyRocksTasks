README.md# DiyRocksTasks

This repository contains the solutions for a two-part coding task:

1. **Task 1** – Angular app consuming a public REST API (JSONPlaceholder), displaying posts with pagination and comments.
2. **Task 2** – Groovy Spring Boot backend + Angular frontend where a button starts a random word stream, pushed live to the browser every 5 seconds via WebSockets.

---

## Project Structure

```text
DiyRocksTasks/
├─ task1/
│  ├─ src/
│  │  └─ app/...
│  ├─ package.json
│  └─ angular.json
│
└─ task2/
   ├─ word-stream-backend/       # Groovy + Spring Boot (WebSocket + STOMP)
   │  ├─ build.gradle
   │  └─ src/main/groovy/com/example/wordstream/...
   │
   └─ word-stream-frontend/      # Angular frontend for Task 2
      ├─ src/app/...
      └─ package.json

# Task 1
cd task1
npm install
npm start         # → http://localhost:4200 (Task 1)

# Task 2 backend
cd ../task2/word-stream-backend
gradle bootRun    # → http://localhost:8080, ws://localhost:8080/ws

# Task 2 frontend (in another terminal)
cd ../word-stream-frontend
npm install
npm start         # → http://localhost:4200 (Task 2)


Q1 – Why did you choose WebSockets (instead of polling or WebRTC)?
I chose WebSockets because the use case is server-driven, periodic updates: once the user clicks a button, the server should be able to independently push a new word to the client every five seconds. A WebSocket provides a single, persistent, full-duplex connection so the backend can publish messages whenever it wants without waiting for new HTTP requests, which keeps latency and overhead low. HTTP polling would require the browser to send a request on every interval, wasting bandwidth and duplicating timing logic in every client, while WebRTC is designed for peer-to-peer media and complex data channels and would introduce significant extra signaling complexity for no real benefit. For a simple server→client text stream, WebSockets with STOMP are the most natural and efficient fit.

Q2 – How did you keep the solution clean, modular, and DRY?
I separated responsibilities clearly on both frontend and backend: in Angular, all API and streaming logic lives in dedicated services or components (PostService for REST calls and WordStreamComponent for WebSocket/STOMP handling), while the templates focus purely on presentation and simple interaction. On the backend, WebSocket configuration (WebSocketConfig), streaming logic (WordStreamService), and message handling (WordStreamController) are split into small, focused classes so each one has a single reason to change. Shared concerns like URLs, topics, and scheduling are defined in one place rather than duplicated, which keeps the code DRY and easier to test, reason about, and extend.