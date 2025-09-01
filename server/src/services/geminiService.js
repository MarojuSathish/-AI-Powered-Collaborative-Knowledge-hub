
const { GoogleGenerativeAI } = require("@google/generative-ai");

let client = null;
console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);

if (process.env.GEMINI_API_KEY) {
  try {
    client = new GoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log("Gemini client initialized");
  } catch (err) {
    console.error("Failed to initialize Gemini client:", err.message || err);
  }
} else {
  console.warn("GEMINI_API_KEY not found. Gemini features will be disabled.");
}

// Helper to safely extract text from response
function extractText(result) {
  if (!result) return "";
  try {
    if (typeof result.response?.text === "function") {
      return result.response.text();
    }
    if (result.response?.output?.[0]?.content?.[0]?.text) {
      return result.response.output[0].content[0].text;
    }
    return "";
  } catch {
    return "";
  }
}

// Summarize text
async function summarizeText(text) {
  if (!client) return "Summary unavailable (Gemini not configured)";
  try {
    const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent({
      contents: [
        { role: "user", text: `Summarize in 2-3 sentences:\n\n${text}` }
      ],
    });

    return extractText(result) || "No summary generated";
  } catch (err) {
    console.error("Gemini summarize error:", err.message || err);
    if (err.message?.includes("API key not valid")) {
      return "Summary unavailable (invalid Gemini API key)";
    }
    return "Summary failed";
  }
}

// Generate tags
async function generateTags(text) {
  if (!client) return [];
  try {
    const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent({
      contents: [
        { role: "user", text: `Extract up to 8 short tags (comma separated) for:\n\n${text}` }
      ],
    });

    const raw = extractText(result) || "";
    return raw.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 8);
  } catch (err) {
    console.error("Gemini tags error:", err.message || err);
    if (err.message?.includes("API key not valid")) {
      return ["Invalid Gemini API key"];
    }
    return [];
  }
}

module.exports = { summarizeText, generateTags };
