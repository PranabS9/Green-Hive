# Green Hive REST API Specification & Backend Documentation

This document describes the complete backend API specification, data schemas, and integration endpoints for **Green Hive**.

---

## 1. Quick Start: Running the Backend

The backend is built with zero external dependencies and runs on native Node.js.

### Start Backend Server
```bash
# Option 1: Via npm script
npm run server

# Option 2: Directly with Node
node server/server.js
```
The server will boot on `http://localhost:5000` and automatically initialize the database file at `server/data/db.json`.

### Start React Frontend
In a separate terminal:
```bash
npm run dev
```
In development, the Vite dev server automatically proxies any request starting with `/api` to `http://localhost:5000`.

---

## 2. Base Configuration & Headers

- **Base URL:** `http://localhost:5000/api` (or relative `/api` via Vite proxy)
- **Content-Type:** `application/json`
- **Authentication:** Bearer Token authentication via standard HTTP header:
  ```http
  Authorization: Bearer <session_token>
  ```

---

## 3. Endpoints Summary Table

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | No | Server status & health check |
| `POST` | `/api/auth/register` | No | Register a new student account |
| `POST` | `/api/auth/login` | No | Sign in with username & password |
| `GET` | `/api/auth/me` | Yes | Get authenticated user session |
| `POST` | `/api/auth/logout` | Yes | Invalidate session token |
| `GET` | `/api/user/profile` | Yes | Get current user's profile & statistics |
| `PUT` | `/api/user/profile` | Yes | Update profile (name, hostel, avatar) |
| `POST` | `/api/user/points` | Yes | Award eco points with an action reason |
| `GET` | `/api/leaderboard` | No | Live community leaderboard rankings |
| `GET` | `/api/items` | No | List shared items (`?category=&condition=&search=`) |
| `POST` | `/api/items` | Yes | Post a new preloved item to share (+20 pts) |
| `GET` | `/api/items/:id` | No | Get single shared item details |
| `DELETE` | `/api/items/:id` | Yes | Remove user's item listing |
| `GET` | `/api/messages/threads` | Yes | Get all chat threads for the current user |
| `POST` | `/api/messages/threads` | Yes | Start a chat thread regarding an item |
| `POST` | `/api/messages/threads/:threadId/messages` | Yes | Send a chat message |
| `PUT` | `/api/messages/threads/:threadId/read` | Yes | Mark thread messages as read |
| `POST` | `/api/recycling/log` | Yes | Log recycled item dropoff or meal donation |
| `GET` | `/api/recycling/stats` | No | Get campus impact totals & meals available |
| `POST` | `/api/recycling/claim-meal` | Yes | Claim a shared community meal |

---

## 4. Detailed Endpoint Specifications

### 4.1. Authentication

#### `POST /api/auth/register`
Creates a new user profile in the database.

**Request Body:**
```json
{
  "name": "Alex Mercer",
  "username": "alexm",
  "password": "Password123",
  "hostel": "Hostel Block B, Room 204"
}
```

**Response (`201 Created`):**
```json
{
  "message": "Account created successfully! Welcome to Green Hive.",
  "token": "7a8b9c0d1e2f3a4b5c6d7e8f...",
  "user": {
    "id": "usr_1710123456789",
    "name": "Alex Mercer",
    "username": "alexm",
    "hostel": "Hostel Block B, Room 204",
    "points": 50,
    "recycled": 0,
    "donated": 0,
    "quizScore": 0,
    "streak": 1,
    "lastActionDate": "2026-11-11",
    "avatar": "leaf"
  }
}
```

---

#### `POST /api/auth/login`
Authenticates existing user and generates a session token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin"
}
```

**Response (`200 OK`):**
```json
{
  "message": "Login successful.",
  "token": "9f8e7d6c5b4a3...",
  "user": {
    "id": "usr_admin",
    "name": "Admin Member",
    "username": "admin",
    "hostel": "Hostel Block C, Room 102",
    "points": 340,
    "recycled": 18,
    "donated": 5,
    "quizScore": 90,
    "streak": 5,
    "lastActionDate": "2026-11-11",
    "avatar": "leaf"
  }
}
```

---

### 4.2. User Profile & Points

#### `GET /api/user/profile`
Returns the authenticated user's current profile, eco-points, streak, and badges.

**Response (`200 OK`):**
```json
{
  "user": {
    "id": "usr_admin",
    "name": "Admin Member",
    "username": "admin",
    "hostel": "Hostel Block C, Room 102",
    "points": 340,
    "recycled": 18,
    "donated": 5,
    "quizScore": 90,
    "streak": 5,
    "lastActionDate": "2026-11-11",
    "avatar": "leaf"
  }
}
```

---

#### `PUT /api/user/profile`
Updates user profile settings (name, hostel, avatar).

**Request Body:**
```json
{
  "name": "Alex M. Johnson",
  "hostel": "Block A, Room 301",
  "avatar": "sprout"
}
```

**Response (`200 OK`):**
```json
{
  "message": "Profile updated.",
  "user": {
    "id": "usr_admin",
    "name": "Alex M. Johnson",
    "username": "admin",
    "hostel": "Block A, Room 301",
    "points": 340,
    "recycled": 18,
    "donated": 5,
    "quizScore": 90,
    "streak": 5,
    "lastActionDate": "2026-11-11",
    "avatar": "sprout"
  }
}
```

---

#### `POST /api/user/points`
Awards eco points to the user for completing sustainable actions.

**Request Body:**
```json
{
  "amount": 25,
  "reason": "Completed daily sustainability quiz"
}
```

**Response (`200 OK`):**
```json
{
  "message": "Awarded 25 eco-points.",
  "points": 365,
  "user": { ... }
}
```

---

### 4.3. Community Leaderboard

#### `GET /api/leaderboard`
Returns community rankings sorted by total eco-points.

**Response (`200 OK`):**
```json
{
  "leaderboard": [
    {
      "id": "usr_arjun",
      "name": "Arjun K.",
      "hostel": "Block B",
      "points": 420,
      "recycled": 24,
      "donated": 8,
      "avatar": "sprout"
    },
    {
      "id": "usr_admin",
      "name": "Alex M. Johnson",
      "hostel": "Block A",
      "points": 365,
      "recycled": 18,
      "donated": 5,
      "avatar": "leaf"
    }
  ]
}
```

---

### 4.4. Share & Give Marketplace

#### `GET /api/items`
Query Parameters (optional):
- `category`: `All` | `Clothes` | `Shoes` | `Other`
- `condition`: `All` | `New` | `Good` | `Worn`
- `search`: string keyword

**Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "item_1",
      "title": "Engineering Physics Textbook",
      "category": "Other",
      "condition": "Good",
      "description": "First year Engineering Physics textbook. Clean pages.",
      "pickup": "Hostel Block C, Room 102",
      "distance": "0.4 km",
      "postedBy": "Arjun K.",
      "userId": "usr_arjun",
      "avatar": "AK",
      "postedAt": "2026-11-11T09:00:00.000Z",
      "photo": null,
      "emoji": "book"
    }
  ]
}
```

---

#### `POST /api/items`
Posts a new item for student sharing.

**Request Body:**
```json
{
  "title": "TI-84 Plus Graphing Calculator",
  "category": "Other",
  "condition": "Good",
  "description": "Works great, fresh AAA batteries included. Finished Math 201.",
  "pickup": "Library Steps / Common Room",
  "emoji": "package"
}
```

**Response (`201 Created`):**
```json
{
  "message": "Item posted successfully! You earned +20 eco-points.",
  "item": {
    "id": "item_1710123999999",
    "title": "TI-84 Plus Graphing Calculator",
    "category": "Other",
    "condition": "Good",
    "description": "Works great, fresh AAA batteries included.",
    "pickup": "Library Steps / Common Room",
    "distance": "0 km",
    "postedBy": "Alex M. Johnson",
    "userId": "usr_admin",
    "avatar": "AJ",
    "postedAt": "2026-11-11T10:30:00.000Z",
    "photo": null,
    "emoji": "package"
  },
  "userPoints": 385
}
```

---

### 4.5. Messages & Chat

#### `GET /api/messages/threads`
Returns all active conversation threads for the user.

**Response (`200 OK`):**
```json
{
  "threads": [
    {
      "id": "thread_1",
      "itemId": "item_1",
      "itemTitle": "Engineering Physics Textbook",
      "participantName": "Arjun K.",
      "participantAvatar": "AK",
      "unreadCount": 0,
      "messages": [
        {
          "id": "msg_1",
          "from": "me",
          "text": "Hi Arjun! Is the textbook still available?",
          "timestamp": "2026-11-11T09:30:00.000Z"
        },
        {
          "id": "msg_2",
          "from": "other",
          "text": "Yes! I can meet you at the cafeteria at 5 PM.",
          "timestamp": "2026-11-11T09:45:00.000Z"
        }
      ]
    }
  ]
}
```

---

#### `POST /api/messages/threads/:threadId/messages`
Sends a new message in a conversation.

**Request Body:**
```json
{
  "text": "Sounds good! I'll see you near the entrance."
}
```

**Response (`201 Created`):**
```json
{
  "message": {
    "id": "msg_1710124111111",
    "from": "me",
    "text": "Sounds good! I'll see you near the entrance.",
    "timestamp": "2026-11-11T10:35:00.000Z"
  },
  "thread": { ... }
}
```

---

### 4.6. Recycling & Community Impact

#### `POST /api/recycling/log`
Logs an eco action (e.g. e-waste recycling or meal contribution).

**Request Body:**
```json
{
  "category": "E-Waste",
  "action": "recycled"
}
```

**Response (`201 Created`):**
```json
{
  "message": "Recycling action logged successfully.",
  "user": {
    "points": 400,
    "recycled": 19,
    "streak": 5,
    ...
  },
  "mealsAvailable": 8
}
```

---

#### `GET /api/recycling/stats`
Returns aggregate community metrics.

**Response (`200 OK`):**
```json
{
  "mealsAvailable": 8,
  "totalRecycled": 1420,
  "totalCo2SavedKg": 3250
}
```

