// src/utils/embeddingService.js
const axios = require("axios");

async function embedText(text) {
  if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY not found. Embeddings disabled.");
    return [];
  }

  try {
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/embedding-001:embedContent",
      {
        model: "models/embedding-001",
        content: { parts: [{ text }] },
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
      }
    );

    // Embedding vector is here
    return response.data.embedding?.values || [];
  } catch (err) {
    console.error(
      "Embedding API error:",
      err.response?.data || err.message || err
    );
    return [];
  }
}

module.exports = { embedText };