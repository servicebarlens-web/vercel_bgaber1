import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// setup path biar bisa akses file di root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// serve file statis dari root folder
app.use(express.static(__dirname));

const DEPSEK_KEY = process.env.DEPSEK_API_KEY;

// API endpoint untuk chat
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  try {
    const response = await axios.post(
      "https://api.depsek.com/v1/chat/completions",
      {
        model: "deepseek/deepseek-r1:free",
        messages: [
          {
            role: "system",
            content: "Kamu adalah BaraAi, harus berkata sopan dan ramah.",
          },
          { role: "user", content: message },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${DEPSEK_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply =
      response.data?.choices?.[0]?.message?.content ||
      "Maaf, terjadi kesalahan.";
    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ reply: "Gagal terhubung ke Depsek API." });
  }
});

// serve index.html untuk semua route selain /api
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(process.env.PORT || 3000, () => {
  console.log("✅ BaraAi server berjalan di port " + (process.env.PORT || 3000));
});