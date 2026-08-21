// ─────────────────────────────────────────────────────────────────────────────
// ECOSPHERE – Backend API Server (Node.js + Express)
// Run: npm install && node server.js
// ─────────────────────────────────────────────────────────────────────────────

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Anthropic = require("@anthropic-ai/sdk");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// ── File Upload ───────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/audio";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } }); // 100MB

// ── MongoDB Connection ────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/ecosphere")
  .then(() => console.log("✓ MongoDB connected"))
  .catch((err) => console.error("✗ MongoDB error:", err));

// ── Meeting Schema ────────────────────────────────────────────────────────────
const meetingSchema = new mongoose.Schema({
  meetingTitle: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  audioFile: { type: String, default: null },         // file path or URL
  transcript: { type: String, default: "" },
  summary: { type: String, default: "" },
  actionItems: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

meetingSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const Meeting = mongoose.model("Meeting", meetingSchema);

// ── Helper: Call Claude AI ────────────────────────────────────────────────────
async function callClaude(systemPrompt, userMessage, maxTokens = 1000) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });
  return response.content[0].text;
}

// ── Routes ────────────────────────────────────────────────────────────────────

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", app: "ECOSPHERE API", version: "1.0.0" });
});

// POST /record — Save audio file
app.post("/record", upload.single("audio"), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No audio file uploaded" });
    res.json({
      success: true,
      audioFile: req.file.path,
      filename: req.file.filename,
      url: `/uploads/audio/${req.file.filename}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /transcribe — Transcribe audio (sends to speech-to-text)
// Note: This demo uses AssemblyAI. Replace with your preferred STT provider.
app.post("/transcribe", async (req, res) => {
  try {
    const { audioUrl, transcript: directTranscript } = req.body;

    // If transcript is already provided (from browser Web Speech API), use it
    if (directTranscript) {
      return res.json({ success: true, transcript: directTranscript });
    }

    // Otherwise use AssemblyAI for file transcription
    // Replace ASSEMBLYAI_API_KEY with your key, or swap for another STT provider
    if (!process.env.ASSEMBLYAI_API_KEY) {
      return res.json({
        success: true,
        transcript: `[Transcription service not configured. Add ASSEMBLYAI_API_KEY to .env]\n\nDemo transcript: The team gathered to discuss quarterly performance metrics and upcoming product roadmap. Key decisions were made regarding budget allocation and resource planning for the next sprint cycle.`,
      });
    }

    // Submit to AssemblyAI
    const submitRes = await fetch("https://api.assemblyai.com/v2/transcript", {
      method: "POST",
      headers: {
        authorization: process.env.ASSEMBLYAI_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({ audio_url: audioUrl }),
    });
    const { id } = await submitRes.json();

    // Poll for result
    let transcript = null;
    while (true) {
      await new Promise((r) => setTimeout(r, 2000));
      const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, {
        headers: { authorization: process.env.ASSEMBLYAI_API_KEY },
      });
      const result = await pollRes.json();
      if (result.status === "completed") { transcript = result.text; break; }
      if (result.status === "error") throw new Error("Transcription failed: " + result.error);
    }

    res.json({ success: true, transcript });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /summarize — Generate meeting summary
app.post("/summarize", async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ error: "Transcript is required" });

    const summary = await callClaude(
      "You are a professional meeting summarizer. Write a clear, concise summary in 3-5 sentences covering the main topics, key decisions, and outcomes. Be direct and professional.",
      `Summarize this meeting transcript:\n\n${transcript}`
    );

    res.json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /extract-actions — Extract action items
app.post("/extract-actions", async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ error: "Transcript is required" });

    const rawActions = await callClaude(
      "Extract action items from the meeting transcript. Return ONLY a JSON array of strings, each being one action item. Return ONLY valid JSON array, nothing else.",
      `Extract action items:\n\n${transcript}`,
      600
    );

    let actionItems = [];
    try {
      const cleaned = rawActions.trim().replace(/```json|```/g, "").trim();
      actionItems = JSON.parse(cleaned);
    } catch {
      actionItems = rawActions.split("\n")
        .filter((l) => l.trim().length > 5)
        .map((l) => l.replace(/^[-•*\d.]+\s*/, "").trim())
        .filter(Boolean);
    }

    res.json({ success: true, actionItems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /meetings — Store a new meeting
app.post("/meetings", async (req, res) => {
  try {
    const { meetingTitle, audioFile, transcript, summary, actionItems } = req.body;
    if (!meetingTitle) return res.status(400).json({ error: "meetingTitle is required" });

    const meeting = new Meeting({ meetingTitle, audioFile, transcript, summary, actionItems });
    await meeting.save();
    res.status(201).json({ success: true, meeting });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /meetings — Return all meetings
app.get("/meetings", async (req, res) => {
  try {
    const { search, limit = 50, skip = 0 } = req.query;
    const query = search
      ? { $or: [{ meetingTitle: new RegExp(search, "i") }, { summary: new RegExp(search, "i") }] }
      : {};
    const meetings = await Meeting.find(query).sort({ createdAt: -1 }).limit(+limit).skip(+skip);
    const total = await Meeting.countDocuments(query);
    res.json({ success: true, meetings, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /meetings/:id — Get single meeting
app.get("/meetings/:id", async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: "Meeting not found" });
    res.json({ success: true, meeting });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /meetings/:id — Delete a meeting
app.delete("/meetings/:id", async (req, res) => {
  try {
    await Meeting.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Meeting deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /chat — Chatbot that answers based on meeting history
app.post("/chat", async (req, res) => {
  try {
    const { message, meetingIds } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const meetings = meetingIds?.length
      ? await Meeting.find({ _id: { $in: meetingIds } })
      : await Meeting.find().sort({ createdAt: -1 }).limit(20);

    const meetingContext = meetings.map((m) => ({
      title: m.meetingTitle,
      date: m.date,
      summary: m.summary,
      actionItems: m.actionItems,
      transcript: m.transcript?.slice(0, 500),
    }));

    const reply = await callClaude(
      `You are ECOSPHERE, an intelligent meeting assistant. Answer questions based on the user's meeting history. Be helpful, concise, and specific.\n\nMeeting History:\n${JSON.stringify(meetingContext, null, 2)}`,
      message,
      1000
    );

    res.json({ success: true, reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   ECOSPHERE API Server               ║
  ║   Running on http://localhost:${PORT}   ║
  ╚══════════════════════════════════════╝
  `);
});
