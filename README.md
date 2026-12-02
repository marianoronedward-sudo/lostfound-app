# Campus Lost & Found — IT 412 Final Project

Node.js/Express web app deployed on **Render**, storing data in **MongoDB Atlas**.

**Live URL:** `https://YOUR-APP.onrender.com` (replace after deploying)

## API

| Method | Route | Success | Errors |
|---|---|---|---|
| GET | `/api/items` (optional `?type=lost\|found`) | 200 OK | 400 invalid type |
| POST | `/api/items` | 201 Created | 400 missing/invalid fields |
| GET | `/api/stats` | 200 OK | — |

POST body example:
```json
{ "title": "Black umbrella", "type": "lost", "location": "Library", "description": "Has a wooden handle", "contact": "me@example.com" }
```

## Run locally
```bash
npm install
cp .env.example .env   # then paste your Atlas connection string
npm start              # http://localhost:3000
```

## Deploy (see DEPLOYMENT-GUIDE.md)
