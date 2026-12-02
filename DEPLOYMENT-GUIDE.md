# Step-by-step: finish the project (about 30 minutes)

## 1. MongoDB Atlas (Part 3)
1. Sign up at mongodb.com/atlas, create a free **M0** cluster (region: Singapore is closest).
2. **Database Access** → Add Database User (username + password; save them).
3. **Network Access** → Add IP Address → `0.0.0.0/0` (needed because Render's IPs change; fine for a class project).
4. **Database** → Connect → Drivers → copy the connection string. Replace `<password>` and add `/lostfound` before the `?`.
5. Local test: put it in `.env` as `MONGODB_URI`, run `npm install && npm start`, post an item.

## 2. GitHub (Part 2)
```bash
git init
git add .
git commit -m "Campus Lost & Found"
git branch -M main
git remote add origin https://github.com/<you>/lostfound-app.git
git push -u origin main
```
Make the repo **public**. Confirm `.env` was NOT pushed.

## 3. Render (Part 2)
1. render.com → New → **Web Service** → connect the GitHub repo.
2. Runtime: Node. Build command: `npm install`. Start command: `npm start`. Instance type: **Free**.
3. Environment → add `MONGODB_URI` = your Atlas string.
4. Deploy. When it shows **Live**, open your `.onrender.com` URL. (Free tier sleeps when idle; first load may take ~50 seconds. Open it before presenting.)

## 4. Testing evidence in Postman (Part 4), screenshot each
| # | Request | Expect |
|---|---|---|
| 1 | POST `/api/items` with valid JSON (Body → raw → JSON) | 201 Created |
| 2 | POST `/api/items` with `{"title":""}` | 400 Bad Request |
| 3 | GET `/api/items` | 200 OK, your record in the array |
| 4 | GET `/api/items?type=banana` | 400 Bad Request |
| 5 | GET `/api/stats` | 200 OK |

Also screenshot: Atlas collection showing the stored record, Render "Live" status, and the web page showing a posted item.

## 5. Submission checklist
- [ ] Public GitHub repo link
- [ ] Live `.onrender.com` URL
- [ ] REFLECTION.md (print or export as 1 page) + system-diagram.svg
- [ ] Postman screenshots + Atlas screenshot
