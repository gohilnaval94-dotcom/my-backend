const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: "../.env" });

const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;

console.log("GEMINI KEY LOADED:", !!apiKey);

if (!apiKey) {
  console.error("ERROR: GEMINI_API_KEY is missing from .env");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

app.get("/", (req, res) => {
  res.json({ status: "Naval AI server is running" });
});

app.post("/ask", async (req, res) => {
  try {
    const message = req.body?.message;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    console.log("GEMINI QUESTION:", message);

    const startTime = Date.now();

    const model = genAI.getGenerativeModel({
      model: "gemini-flash-lite-latest",
      systemInstruction:
        "You are Naval AI, a helpful voice assistant. Always refer to yourself as Naval AI or Naval, never mention Gemini, Google, or that you are a large language model. If asked your name, say you are Naval. Keep answers natural, conversational, and speech-friendly -- no markdown, no asterisks, no bullet points.",
    });

    const result = await model.generateContent(message);

    const text = result.response.text();

    const elapsed = Date.now() - startTime;
    console.log(`GEMINI SUCCESS (${elapsed}ms):`, text);

    res.json({ reply: text });
  } catch (error) {
    console.error("GEMINI ERROR MESSAGE:", error?.message);
    console.error("GEMINI ERROR NAME:", error?.name);
    console.error("GEMINI ERROR STATUS:", error?.status);
    console.error("GEMINI ERROR STACK:", error?.stack);

    res.status(500).json({ error: "Gemini request failed" });
  }
});

const PORT = 3000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("Naval AI server running on port " + PORT);
});

server.on("error", (error) => {
  console.error("SERVER ERROR:", error);
});

process.on("uncaughtException", (error) => {
  console.error("UNCAUGHT EXCEPTION:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("UNHANDLED REJECTION:", error);
});

setInterval(() => {}, 1000);