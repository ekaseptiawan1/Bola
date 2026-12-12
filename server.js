const express = require("express");
const helmet = require("helmet");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const app = express();
const PORT = Number(process.env.PORT || 8080);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "channels.json");

if (process.env.NODE_ENV === "production" && ADMIN_TOKEN.length < 32) {
  throw new Error("ADMIN_TOKEN must be set to a random value of at least 32 characters in production.");
}

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]\n", { mode: 0o600 });

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https:"],
      mediaSrc: ["'self'", "blob:", "https:"],
      upgradeInsecureRequests: null
    }
  }
}));
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

function readChannels() {
  try {
    const value = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function writeChannels(channels) {
  const temp = DATA_FILE + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(channels, null, 2) + "\n", { mode: 0o600 });
  fs.renameSync(temp, DATA_FILE);
}
function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) return res.status(503).json({ error: "Admin belum dikonfigurasi. Atur ADMIN_TOKEN di environment server." });
  const supplied = req.get("x-admin-token") || "";
  const a = Buffer.from(supplied);
  const b = Buffer.from(ADMIN_TOKEN);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Token admin tidak valid." });
  }
  next();
}
function validateChannel(body) {
  const name = String(body.name || "").trim().slice(0, 90);
  const description = String(body.description || "").trim().slice(0, 240);
  const category = String(body.category || "Sepak Bola Indonesia").trim().slice(0, 70);
  const streamUrl = String(body.streamUrl || "").trim();
  const status = body.status === "offline" ? "offline" : "live";
  if (!name) return { error: "Nama saluran wajib diisi." };
  let parsed;
  try { parsed = new URL(streamUrl); } catch { return { error: "URL stream tidak valid." }; }
  if (parsed.protocol !== "https:") return { error: "URL stream harus menggunakan HTTPS." };
  if (!/^https:\/\//i.test(streamUrl)) return { error: "URL stream harus HTTPS." };
  return { value: { name, description, category, streamUrl, status } };
}

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "BOLA LIVE ID" }));
app.get("/api/channels", (_req, res) => {
  const channels = readChannels().map(({ id, name, description, category, streamUrl, status, updatedAt }) =>
    ({ id, name, description, category, streamUrl, status, updatedAt }));
  res.set("Cache-Control", "no-store").json({ channels });
});
app.post("/api/admin/channels", requireAdmin, (req, res) => {
  const checked = validateChannel(req.body || {});
  if (checked.error) return res.status(400).json({ error: checked.error });
  const channels = readChannels();
  const channel = { id: crypto.randomUUID(), ...checked.value, updatedAt: new Date().toISOString() };
  channels.unshift(channel);
  writeChannels(channels);
  res.status(201).json({ channel });
});
app.put("/api/admin/channels/:id", requireAdmin, (req, res) => {
  const checked = validateChannel(req.body || {});
  if (checked.error) return res.status(400).json({ error: checked.error });
  const channels = readChannels();
  const index = channels.findIndex(c => c.id === req.params.id);
  if (index < 0) return res.status(404).json({ error: "Saluran tidak ditemukan." });
  channels[index] = { ...channels[index], ...checked.value, updatedAt: new Date().toISOString() };
  writeChannels(channels);
  res.json({ channel: channels[index] });
});
app.delete("/api/admin/channels/:id", requireAdmin, (req, res) => {
  const channels = readChannels();
  const next = channels.filter(c => c.id !== req.params.id);
  if (next.length === channels.length) return res.status(404).json({ error: "Saluran tidak ditemukan." });
  writeChannels(next);
  res.status(204).end();
});
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API endpoint tidak ditemukan." });
  res.sendFile(path.join(__dirname, "public", "index.html"), err => { if (err) next(err); });
});
app.listen(PORT, "0.0.0.0", () => console.log(`BOLA LIVE ID listening on port ${PORT}`));
