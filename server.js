require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- Database (MongoDB Atlas) ----------
const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    type: { type: String, required: true, enum: ["lost", "found"] },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    contact: { type: String, required: true, trim: true, maxlength: 80 },
  },
  { timestamps: true }
);
const Item = mongoose.model("Item", itemSchema);

// ---------- API routes ----------

// GET /api/items -> 200 OK, list of records (newest first)
app.get("/api/items", async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) {
      if (!["lost", "found"].includes(req.query.type)) {
        return res.status(400).json({ error: "type must be 'lost' or 'found'" });
      }
      filter.type = req.query.type;
    }
    const items = await Item.find(filter).sort({ createdAt: -1 }).limit(100);
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: "Could not retrieve items" });
  }
});

// POST /api/items -> 201 Created, or 400 Bad Request when validation fails
app.post("/api/items", async (req, res) => {
  const { title, type, location, description, contact } = req.body || {};
  const errors = [];
  if (!title || !String(title).trim()) errors.push("title is required");
  if (!["lost", "found"].includes(type)) errors.push("type must be 'lost' or 'found'");
  if (!location || !String(location).trim()) errors.push("location is required");
  if (!contact || !String(contact).trim()) errors.push("contact is required");
  if (errors.length) return res.status(400).json({ errors });

  try {
    const item = await Item.create({ title, type, location, description, contact });
    res.status(201).json(item);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ errors: Object.values(err.errors).map((e) => e.message) });
    }
    res.status(500).json({ error: "Could not save item" });
  }
});

// GET /api/stats -> 200 OK, business logic: counts + possible matches
// A "possible match" is a lost and a found item sharing a title keyword.
app.get("/api/stats", async (req, res) => {
  try {
    const items = await Item.find().lean();
    const lost = items.filter((i) => i.type === "lost");
    const found = items.filter((i) => i.type === "found");
    const words = (t) => t.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
    const matches = [];
    for (const l of lost) {
      for (const f of found) {
        const shared = words(l.title).filter((w) => words(f.title).includes(w));
        if (shared.length) matches.push({ lost: l.title, found: f.title, keyword: shared[0] });
      }
    }
    res.status(200).json({ total: items.length, lost: lost.length, found: found.length, matches });
  } catch (err) {
    res.status(500).json({ error: "Could not compute stats" });
  }
});

// Unknown API route -> 404
app.use("/api", (req, res) => res.status(404).json({ error: "Route not found" }));

// ---------- Start ----------
const PORT = process.env.PORT || 3000;
if (!process.env.MONGODB_URI) {
  console.error("Missing MONGODB_URI environment variable.");
  process.exit(1);
}
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
