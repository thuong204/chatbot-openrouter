import express from "express";
import "dotenv/config";
import { chatOnce } from "./agent.js";

const app = express();
const port = Number(process.env.PORT || 3000);
const HISTORY_LIMIT = Number(process.env.AI_HISTORY_LIMIT || 12);

const sessions = new Map();

function getHistory(sessionId) {
  if (!sessionId) return [];
  if (!sessions.has(sessionId)) sessions.set(sessionId, []);
  return sessions.get(sessionId);
}

function appendHistory(sessionId, userText, assistantText) {
  if (!sessionId) return;
  const history = getHistory(sessionId);
  history.push({ role: "user", content: userText });
  history.push({ role: "assistant", content: assistantText });
  while (history.length > HISTORY_LIMIT * 2) history.shift();
}

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/chat", async (req, res) => {
  const message = String(req.body?.message || "").trim();
  const sessionId = String(req.body?.sessionId || "").trim();

  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    const history = getHistory(sessionId);
    const reply = await chatOnce(message, history);
    appendHistory(sessionId, message, reply);
    return res.json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected error" });
  }
});

app.post("/api/reset", (req, res) => {
  const sessionId = String(req.body?.sessionId || "").trim();
  if (sessionId) sessions.delete(sessionId);
  res.json({ ok: true });
});

app.listen(port, () => {
  console.log(`Chatbot UI running at http://localhost:${port}`);
});
