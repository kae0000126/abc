import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Video Upload Storage Setup
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const VIDEOS_DIR = path.join(UPLOADS_DIR, "videos");
const VIDEOS_META_FILE = path.join(UPLOADS_DIR, "videos.json");
const USERS_DB_FILE = path.join(UPLOADS_DIR, "users.json");

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, actualSalt, 64).toString("hex");
  return { hash, salt: actualSalt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  try {
    const { hash } = hashPassword(password, salt);
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(storedHash, "hex"));
  } catch {
    return false;
  }
}

interface StoredTopicScore {
  preTestScore?: number;
  preTestTotal?: number;
  preTestDate?: string;
  postTestScore?: number;
  postTestTotal?: number;
  postTestDate?: string;
  completed?: boolean;
}

interface StoredUser {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: "student" | "teacher";
  grade: string;
  avatar: string;
  createdAt: string;
  passwordHash: string;
  passwordSalt: string;
  testScores: Record<string, StoredTopicScore>;
}

function createSeedUsers(): Record<string, StoredUser> {
  const studentCreds = hashPassword("123");
  const teacherCreds = hashPassword("123");
  return {
    "demo-student-01": {
      id: "demo-student-01",
      username: "student_demo",
      name: "สมเกียรติ ตั้งใจเรียน",
      email: "student@math7.edu",
      role: "student",
      grade: "ปวช. 1 (ประกาศนียบัตรวิชาชีพ ชั้นปีที่ 1)",
      avatar: "🎓",
      createdAt: "2026-09-14T08:00:00.000Z",
      passwordHash: studentCreds.hash,
      passwordSalt: studentCreds.salt,
      testScores: {
        "01-linear-equation": {
          preTestScore: 9,
          preTestTotal: 15,
          preTestDate: "2026-09-14T10:00:00.000Z",
          postTestScore: 13,
          postTestTotal: 15,
          postTestDate: "2026-09-14T11:30:00.000Z",
          completed: true,
        },
        "02-system-of-linear-equations": {
          preTestScore: 7,
          preTestTotal: 15,
          preTestDate: "2026-09-15T09:00:00.000Z",
          completed: false,
        },
      },
    },
    "demo-teacher-01": {
      id: "demo-teacher-01",
      username: "teacher_demo",
      name: "อ.วิชัย ใจดี (ครูผู้สอน)",
      email: "teacher@math7.edu",
      role: "teacher",
      grade: "ครูผู้สอนคณิตศาสตร์พื้นฐานอาชีพ",
      avatar: "👨‍🏫",
      createdAt: "2026-09-10T08:00:00.000Z",
      passwordHash: teacherCreds.hash,
      passwordSalt: teacherCreds.salt,
      testScores: {},
    },
  };
}

function ensureUploadStorage() {
  if (!fs.existsSync(VIDEOS_DIR)) {
    fs.mkdirSync(VIDEOS_DIR, { recursive: true });
  }
  if (!fs.existsSync(VIDEOS_META_FILE)) {
    fs.writeFileSync(VIDEOS_META_FILE, "[]", "utf-8");
  }
  if (!fs.existsSync(USERS_DB_FILE)) {
    const seeds = createSeedUsers();
    fs.writeFileSync(USERS_DB_FILE, JSON.stringify(seeds, null, 2), "utf-8");
  }
}

ensureUploadStorage();

function readUsersDb(): Record<string, StoredUser> {
  try {
    ensureUploadStorage();
    const raw = fs.readFileSync(USERS_DB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    const db: Record<string, StoredUser> = parsed && typeof parsed === "object" ? parsed : {};
    const seeds = createSeedUsers();
    let changed = false;
    if (!db["demo-student-01"]) {
      db["demo-student-01"] = seeds["demo-student-01"];
      changed = true;
    }
    if (!db["demo-teacher-01"]) {
      db["demo-teacher-01"] = seeds["demo-teacher-01"];
      changed = true;
    }
    if (changed) {
      writeUsersDb(db);
    }
    return db;
  } catch {
    const seeds = createSeedUsers();
    writeUsersDb(seeds);
    return seeds;
  }
}

function writeUsersDb(db: Record<string, StoredUser>) {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  fs.writeFileSync(USERS_DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

function sanitizeUser(u: StoredUser) {
  const { passwordHash: _ph, passwordSalt: _ps, ...publicUser } = u;
  return publicUser;
}

interface StoredVideoClip {
  id: string;
  title: string;
  topicId: string;
  description: string;
  uploaderName: string;
  tag: string;
  sourceType: "file" | "youtube" | "url";
  videoUrl: string;
  youtubeId?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  duration?: string;
  createdAt: string;
}

function readVideosMetadata(): StoredVideoClip[] {
  try {
    ensureUploadStorage();
    const raw = fs.readFileSync(VIDEOS_META_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeVideosMetadata(list: StoredVideoClip[]) {
  ensureUploadStorage();
  fs.writeFileSync(VIDEOS_META_FILE, JSON.stringify(list, null, 2), "utf-8");
}

function extractYoutubeId(url: string): string | null {
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const match = trimmed.match(p);
    if (match && match[1]) return match[1];
  }
  return null;
}

const videoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadStorage();
    cb(null, VIDEOS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".mp4";
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    cb(null, safeName);
  },
});

const uploadVideoMiddleware = multer({
  storage: videoStorage,
  limits: {
    fileSize: 150 * 1024 * 1024, // 150MB max
  },
  fileFilter: (_req, file, cb) => {
    const allowedExts = [".mp4", ".webm", ".mov", ".m4v", ".avi", ".mkv", ".ogv"];
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (file.mimetype.startsWith("video/") || allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("รองรับเฉพาะไฟล์วิดีโอ (.mp4, .webm, .mov, .m4v, .mkv, .avi) เท่านั้น"));
    }
  },
});

// Serve uploaded videos with HTTP range support
app.use("/uploads", express.static(UPLOADS_DIR));

// Lazy initialization of Gemini client
let geminiClient: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

/**
 * Converts raw 16-bit linear PCM audio to WAV format by attaching a standard 44-byte RIFF header
 */
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitDepth = 16): Buffer {
  const byteRate = (sampleRate * numChannels * bitDepth) / 8;
  const blockAlign = (numChannels * bitDepth) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  // RIFF Chunk Descriptor
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);

  // "fmt " Sub-chunk
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitDepth, 34);

  // "data" Sub-chunk
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// API: AI Text-to-Speech using gemini-3.1-flash-tts-preview
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Missing text to synthesize" });
    }

    const ai = getGemini();
    if (!ai) {
      return res.status(200).json({
        fallback: true,
        message: "API key is not configured. Client fallback will use Web Speech Synthesis.",
      });
    }

    // Supported prebuilt voices: 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
    const allowedVoices = ["Kore", "Puck", "Charon", "Fenrir", "Zephyr"];
    const selectedVoice = allowedVoices.includes(voice) ? voice : "Kore";

    const prompt = `Say warmly, clearly and informatively in Thai for vocational students: ${text.slice(0, 800)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;

    if (!base64Audio) {
      return res.status(200).json({
        fallback: true,
        message: "TTS model did not return audio data, switching to client speech synthesis.",
      });
    }

    const pcmBuffer = Buffer.from(base64Audio, "base64");
    const wavBuffer = pcmToWav(pcmBuffer, 24000, 1, 16);
    const wavBase64 = `data:audio/wav;base64,${wavBuffer.toString("base64")}`;

    return res.json({
      success: true,
      audioUrl: wavBase64,
      voice: selectedVoice,
      sampleRate: 24000,
      format: "wav",
    });
  } catch (error: any) {
    console.error("Gemini TTS error:", error?.message || error);
    return res.status(200).json({
      fallback: true,
      error: error?.message || "TTS error",
      message: "An error occurred with Gemini TTS; switching to client speech synthesis.",
    });
  }
});

// API: Generate Vocational Math Narration Script using gemini-3.8-flash
app.post("/api/gemini/generate-narration", async (req, res) => {
  try {
    const { topicTitle, topicConcept, style = "summary", voice = "Kore" } = req.body;

    const ai = getGemini();
    if (!ai) {
      return res.status(200).json({
        fallback: true,
        script: `สวัสดีครับน้องๆ นักเรียน ปวช. ทุกคน สำหรับบทเรียนเรื่อง "${topicTitle || 'คณิตศาสตร์พื้นฐานอาชีพ'}" เป็นหัวข้อที่มีความสำคัญอย่างยิ่งทั้งในการสอบและการนำไปประยุกต์ใช้ในสายวิชาชีพ ขอให้น้องๆ ตั้งใจทบทวนหลักการและฝึกทำโจทย์อย่างสม่ำเสมอครับ`,
      });
    }

    const prompt = `คุณคืออาจารย์คณิตศาสตร์พื้นฐานอาชีพสำหรับหลักสูตร ปวช. (ประกาศนียบัตรวิชาชีพ)
จงเขียน "บทบรรยายคลิปเสียงสั้น (Audio Narration Script)" ความยาวประมาณ 150-250 คำ เป็นภาษาไทยที่ฟังเข้าใจง่าย น่าสนใจ น้ำเสียงอบอุ่นและให้กำลังใจ
หัวข้อ: "${topicTitle}"
ประเด็นสำคัญ: "${topicConcept || topicTitle}"
รูปแบบที่ต้องการ: ${style === 'exam' ? 'สรุปเทคนิคและจุดหลอกในข้อสอบ' : style === 'practical' ? 'การประยุกต์ใช้จริงในงานช่างและงานอาชีพ' : 'สรุปสาระสำคัญประจำบทเรียน'}

แนวทางการเขียน:
1. เริ่มต้นด้วยการทักทาย "สวัสดีครับน้องๆ นักเรียน ปวช. ทุกคน..."
2. สรุปใจความสำคัญและสูตรที่ต้องจำ
3. ยกตัวอย่างสถานการณ์จริงในงานอาชีพ 1 ตัวอย่าง
4. ปิดท้ายด้วยข้อคิดหรือกำลังใจในการฝึกฝน`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
    });

    const script = response.text || "";

    // If script generated, try generating TTS audio for it as well!
    let audioUrl: string | null = null;
    try {
      const ttsResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: script.slice(0, 600) }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || "Kore" },
            },
          },
        },
      });
      const rawData = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (rawData) {
        const pcm = Buffer.from(rawData, "base64");
        const wav = pcmToWav(pcm, 24000, 1, 16);
        audioUrl = `data:audio/wav;base64,${wav.toString("base64")}`;
      }
    } catch (ttsErr) {
      console.warn("TTS synthesis error during generate-narration:", ttsErr);
    }

    return res.json({
      success: true,
      script,
      audioUrl,
    });
  } catch (error: any) {
    console.error("Generate narration error:", error);
    return res.status(500).json({ error: error?.message || "Failed to generate script" });
  }
});

// ========================
// AUTH & PROGRESS APIs
// ========================

app.get("/api/auth/accounts", (req, res) => {
  try {
    const roleFilter = typeof req.query.role === "string" ? req.query.role : undefined;
    const db = readUsersDb();
    let list = Object.values(db).map((u) => ({
      username: u.username,
      name: u.name,
      email: u.email,
      role: u.role || "student",
      avatar: u.avatar || (u.role === "teacher" ? "👨‍🏫" : "🎓"),
      grade: u.grade || "",
    }));
    if (roleFilter === "student" || roleFilter === "teacher") {
      list = list.filter((u) => u.role === roleFilter);
    }
    return res.json({ success: true, accounts: list });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "ไม่สามารถโหลดรายชื่อบัญชีได้" });
  }
});

app.post("/api/auth/register", (req, res) => {
  try {
    const { name, username, email = "", password, role = "student", grade = "", avatar } = req.body;
    const trimmedUser = String(username || "").trim().toLowerCase();
    const trimmedEmail = String(email || "").trim().toLowerCase();
    const trimmedName = String(name || "").trim();
    const userRole: "student" | "teacher" = role === "teacher" ? "teacher" : "student";

    if (!trimmedName || !trimmedUser || !password) {
      return res.status(400).json({ error: "กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง" });
    }
    if (String(password).length < 4) {
      return res.status(400).json({ error: "รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร" });
    }

    const db = readUsersDb();
    const usernameExists = Object.values(db).some((u) => u.username.toLowerCase() === trimmedUser);
    if (usernameExists) {
      return res.status(409).json({ error: "ชื่อผู้ใช้นี้มีคนใช้แล้ว กรุณาเลือกชื่อผู้ใช้อื่น" });
    }

    if (trimmedEmail) {
      const emailExists = Object.values(db).some((u) => u.email && u.email.toLowerCase() === trimmedEmail);
      if (emailExists) {
        return res.status(409).json({ error: "อีเมลนี้ถูกใช้งานไปแล้ว กรุณาใช้อีเมลอื่น" });
      }
    }

    const { hash, salt } = hashPassword(String(password));
    const newId = `${userRole}_${Date.now()}_${crypto.randomUUID().slice(0, 5)}`;
    const newUser: StoredUser = {
      id: newId,
      username: trimmedUser,
      name: trimmedName,
      email: trimmedEmail || undefined,
      role: userRole,
      grade:
        String(grade || "").trim() ||
        (userRole === "teacher" ? "ครูผู้สอนคณิตศาสตร์พื้นฐานอาชีพ" : "ปวช. 1 (ประกาศนียบัตรวิชาชีพ ชั้นปีที่ 1)"),
      avatar: avatar || (userRole === "teacher" ? "👨‍🏫" : "🎓"),
      createdAt: new Date().toISOString(),
      passwordHash: hash,
      passwordSalt: salt,
      testScores: {},
    };

    db[newId] = newUser;
    writeUsersDb(db);

    return res.status(201).json({ success: true, user: sanitizeUser(newUser) });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "เกิดข้อผิดพลาดในการสร้างบัญชี" });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const { username, password, expectedRole } = req.body;
    const trimmedUser = String(username || "").trim().toLowerCase();
    if (!trimmedUser || !password) {
      return res.status(400).json({ error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" });
    }

    const db = readUsersDb();
    const found = Object.values(db).find((u) => u.username.toLowerCase() === trimmedUser);
    if (!found || !verifyPassword(String(password), found.passwordHash, found.passwordSalt)) {
      return res.status(401).json({ error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง โปรดลองอีกครั้ง" });
    }

    const actualRole = found.role || "student";
    if (expectedRole && actualRole !== expectedRole) {
      return res.status(403).json({
        error:
          actualRole === "teacher"
            ? 'บัญชีนี้เป็นบัญชี "ครูผู้สอน" กรุณาเลือกประเภทบัญชีครูผู้สอนเพื่อเข้าสู่ระบบ'
            : 'บัญชีนี้เป็นบัญชี "นักเรียน" กรุณาเลือกประเภทบัญชีนักเรียนเพื่อเข้าสู่ระบบ',
      });
    }

    return res.json({ success: true, user: sanitizeUser({ ...found, role: actualRole }) });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" });
  }
});

app.post("/api/auth/demo-login", (req, res) => {
  try {
    const role: "student" | "teacher" = req.body?.role === "teacher" ? "teacher" : "student";
    const db = readUsersDb();
    const targetId = role === "teacher" ? "demo-teacher-01" : "demo-student-01";
    const demoUser = db[targetId];
    if (!demoUser) {
      return res.status(404).json({ error: "ไม่พบบัญชีตัวอย่าง" });
    }
    return res.json({ success: true, user: sanitizeUser(demoUser) });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "เข้าใช้งานบัญชีตัวอย่างไม่สำเร็จ" });
  }
});

app.post("/api/auth/find-for-reset", (req, res) => {
  try {
    const target = String(req.body?.identifier || "").trim().toLowerCase();
    if (!target) {
      return res.status(400).json({ found: false, error: "กรุณาระบุชื่อผู้ใช้ (Username) หรืออีเมล" });
    }
    const db = readUsersDb();
    const found = Object.values(db).find(
      (u) => (u.email && u.email.toLowerCase() === target) || u.username.toLowerCase() === target
    );
    if (!found) {
      return res.status(404).json({ found: false, error: "ไม่พบบัญชีผู้ใช้ที่ตรงกับข้อมูลนี้ในระบบ" });
    }
    return res.json({
      found: true,
      userPreview: {
        username: found.username,
        email: found.email,
        name: found.name,
        role: found.role || "student",
        grade: found.grade,
        avatar: found.avatar,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ found: false, error: err?.message || "ค้นหาบัญชีไม่สำเร็จ" });
  }
});

app.post("/api/auth/reset-password", (req, res) => {
  try {
    const target = String(req.body?.emailOrUsername || "").trim().toLowerCase();
    const newPassword = String(req.body?.newPassword || "");
    if (!target || !newPassword) {
      return res.status(400).json({ success: false, error: "กรุณากรอกข้อมูลให้ครบถ้วน" });
    }
    if (newPassword.length < 4) {
      return res.status(400).json({ success: false, error: "รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร" });
    }

    const db = readUsersDb();
    const userKey = Object.keys(db).find((k) => {
      const u = db[k];
      return (u.email && u.email.toLowerCase() === target) || u.username.toLowerCase() === target;
    });

    if (!userKey || !db[userKey]) {
      return res.status(404).json({ success: false, error: "ไม่พบบัญชีผู้ใช้สำหรับรีเซ็ตรหัสผ่าน" });
    }

    const { hash, salt } = hashPassword(newPassword);
    db[userKey].passwordHash = hash;
    db[userKey].passwordSalt = salt;
    writeUsersDb(db);

    return res.json({ success: true, username: db[userKey].username });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "รีเซ็ตรหัสผ่านไม่สำเร็จ" });
  }
});

app.get("/api/users/:id", (req, res) => {
  try {
    const db = readUsersDb();
    const found = db[req.params.id];
    if (!found) {
      return res.status(404).json({ error: "ไม่พบข้อมูลผู้ใช้" });
    }
    return res.json({ success: true, user: sanitizeUser({ ...found, role: found.role || "student" }) });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "โหลดข้อมูลผู้ใช้ไม่สำเร็จ" });
  }
});

app.post("/api/users/:id/scores", (req, res) => {
  try {
    const { id } = req.params;
    const { topicId, type, score, total } = req.body;
    if (!topicId || (type !== "pre" && type !== "post") || typeof score !== "number" || typeof total !== "number") {
      return res.status(400).json({ error: "ข้อมูลคะแนนไม่ถูกต้อง" });
    }

    const db = readUsersDb();
    const found = db[id];
    if (!found) {
      return res.status(404).json({ error: "ไม่พบบัญชีผู้ใช้" });
    }

    const currentScores = found.testScores || {};
    const existingTopic = currentScores[topicId] || {};
    const passedNow = total > 0 && score / total >= 0.6;

    const updatedTopic: StoredTopicScore = {
      ...existingTopic,
      ...(type === "pre"
        ? {
            preTestScore: score,
            preTestTotal: total,
            preTestDate: new Date().toISOString(),
          }
        : {
            postTestScore: score,
            postTestTotal: total,
            postTestDate: new Date().toISOString(),
            completed: Boolean(existingTopic.completed) || passedNow,
          }),
    };

    found.testScores = {
      ...currentScores,
      [topicId]: updatedTopic,
    };
    db[id] = found;
    writeUsersDb(db);

    return res.json({ success: true, user: sanitizeUser(found) });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "บันทึกคะแนนไม่สำเร็จ" });
  }
});

app.get("/api/teacher/students-progress", (req, res) => {
  try {
    const teacherId = typeof req.query.teacherId === "string" ? req.query.teacherId : "";
    const db = readUsersDb();
    const requester = db[teacherId];

    if (!requester || requester.role !== "teacher") {
      return res.status(403).json({ error: "อนุญาตเฉพาะบัญชีครูผู้สอนในการเข้าถึงรายงานนักเรียนทุกคน" });
    }

    const students = Object.values(db)
      .filter((u) => (u.role || "student") === "student")
      .map((u) => sanitizeUser(u))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return res.json({ success: true, students });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "โหลดข้อมูลความคืบหน้านักเรียนไม่สำเร็จ" });
  }
});

// ========================
// VIDEO UPLOAD & LIBRARY APIs
// ========================

// API: List uploaded video clips
app.get("/api/videos", (req, res) => {
  try {
    const topicId = typeof req.query.topicId === "string" ? req.query.topicId : undefined;
    let videos = readVideosMetadata();
    if (topicId && topicId !== "all") {
      videos = videos.filter((v) => v.topicId === topicId);
    }
    videos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return res.json({ success: true, videos });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "ไม่สามารถโหลดรายการคลิปวิดีโอได้" });
  }
});

// API: Lookup YouTube video metadata via oEmbed
app.get("/api/videos/youtube-info", async (req, res) => {
  try {
    const urlParam = typeof req.query.url === "string" ? req.query.url : "";
    const youtubeId = extractYoutubeId(urlParam);
    if (!youtubeId) {
      return res.status(400).json({ error: "ลิงก์วิดีโอไม่ถูกต้อง" });
    }
    const oembedRes = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${youtubeId}`)}&format=json`
    );
    if (!oembedRes.ok) {
      return res.json({
        success: true,
        youtubeId,
        title: "",
        authorName: "",
        thumbnailUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
      });
    }
    const data = (await oembedRes.json()) as { title?: string; author_name?: string; thumbnail_url?: string };
    return res.json({
      success: true,
      youtubeId,
      title: data.title || "",
      authorName: data.author_name || "",
      thumbnailUrl: data.thumbnail_url || `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    });
  } catch {
    return res.status(500).json({ error: "ไม่สามารถดึงข้อมูลคลิปวิดีโอได้" });
  }
});

// API: Upload video file (Teacher only)
app.post("/api/videos/upload", (req, res) => {
  uploadVideoMiddleware.single("video")(req, res, (err: any) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "ขนาดไฟล์วิดีโอเกินกำหนด (สูงสุด 150 MB)" });
      }
      return res.status(400).json({ error: err?.message || "อัปโหลดไฟล์วิดีโอไม่สำเร็จ" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "กรุณาเลือกไฟล์วิดีโอที่ต้องการอัปโหลด" });
    }

    const userId = String(req.body.userId || req.headers["x-user-id"] || "").trim();
    const db = readUsersDb();
    const requester = userId ? db[userId] : undefined;
    if (!requester || requester.role !== "teacher") {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(403).json({ error: "อนุญาตเฉพาะบัญชีอาจารย์ในการอัปโหลดคลิป" });
    }

    try {
      const title = (req.body.title || "").trim() || req.file.originalname.replace(/\.[^/.]+$/, "");
      const topicId = (req.body.topicId || "general").trim();
      const description = (req.body.description || "").trim();
      const uploaderName = (req.body.uploaderName || "ครูผู้สอน").trim();
      const tag = (req.body.tag || "คลิปสอนเนื้อหา").trim();
      const duration = (req.body.duration || "").trim();

      const newClip: StoredVideoClip = {
        id: `vid_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
        title,
        topicId,
        description,
        uploaderName,
        tag,
        sourceType: "file",
        videoUrl: `/uploads/videos/${req.file.filename}`,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        duration: duration || undefined,
        createdAt: new Date().toISOString(),
      };

      const existing = readVideosMetadata();
      existing.unshift(newClip);
      writeVideosMetadata(existing);

      return res.status(201).json({ success: true, video: newClip });
    } catch (saveErr: any) {
      return res.status(500).json({ error: saveErr?.message || "บันทึกข้อมูลคลิปไม่สำเร็จ" });
    }
  });
});

// API: Add external video URL or YouTube link (Teacher only)
app.post("/api/videos/link", (req, res) => {
  try {
    const { title, topicId = "general", description = "", uploaderName = "ครูผู้สอน", tag = "คลิปสอนเนื้อหา", videoUrl = "", userId } = req.body;

    const requesterId = String(userId || req.headers["x-user-id"] || "").trim();
    const db = readUsersDb();
    const requester = requesterId ? db[requesterId] : undefined;
    if (!requester || requester.role !== "teacher") {
      return res.status(403).json({ error: "อนุญาตเฉพาะบัญชีอาจารย์ในการเพิ่มคลิป" });
    }

    if (!videoUrl || typeof videoUrl !== "string" || !videoUrl.trim()) {
      return res.status(400).json({ error: "กรุณาระบุลิงก์หรือ URL ของคลิปวิดีโอ" });
    }

    const trimmedUrl = videoUrl.trim();
    const youtubeId = extractYoutubeId(trimmedUrl);
    const clipTitle = (title || "").trim() || (youtubeId ? `คลิปวิดีโอการสอน (${youtubeId})` : "คลิปวิดีโอการสอนเพิ่มเติม");

    const newClip: StoredVideoClip = {
      id: `vid_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
      title: clipTitle,
      topicId: String(topicId).trim() || "general",
      description: String(description).trim(),
      uploaderName: String(uploaderName).trim() || "ครูผู้สอน",
      tag: String(tag).trim() || "คลิปสอนเนื้อหา",
      sourceType: youtubeId ? "youtube" : "url",
      videoUrl: trimmedUrl,
      youtubeId: youtubeId || undefined,
      createdAt: new Date().toISOString(),
    };

    const existing = readVideosMetadata();
    existing.unshift(newClip);
    writeVideosMetadata(existing);

    return res.status(201).json({ success: true, video: newClip });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "เพิ่มลิงก์คลิปไม่สำเร็จ" });
  }
});

// API: Delete uploaded video clip (Teacher only)
app.delete("/api/videos/:id", (req, res) => {
  try {
    const { id } = req.params;
    const userId = String(req.query.userId || req.headers["x-user-id"] || "").trim();
    const db = readUsersDb();
    const requester = userId ? db[userId] : undefined;
    if (!requester || requester.role !== "teacher") {
      return res.status(403).json({ error: "อนุญาตเฉพาะบัญชีอาจารย์ในการลบคลิป" });
    }

    const existing = readVideosMetadata();
    const target = existing.find((v) => v.id === id);

    if (!target) {
      return res.status(404).json({ error: "ไม่พบคลิปวิดีโอที่ต้องการลบ" });
    }

    if (target.sourceType === "file" && target.videoUrl.startsWith("/uploads/videos/")) {
      const fileBasename = path.basename(target.videoUrl);
      const filePath = path.join(VIDEOS_DIR, fileBasename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    const updated = existing.filter((v) => v.id !== id);
    writeVideosMetadata(updated);

    return res.json({ success: true, deletedId: id });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "ลบคลิปวิดีโอไม่สำเร็จ" });
  }
});

// Vite middleware & Static Serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
