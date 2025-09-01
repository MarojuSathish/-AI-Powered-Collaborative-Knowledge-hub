const Document = require('../models/Document');
const { summarizeText } = require('../services/geminiService'); // Use summarizeText for Gemini answers
const { embedText } = require('../services/embeddingService');


const askQuestion = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    //Step 1: Generate embedding for the question (optional, fallback to keyword search)
    let questionEmbedding = [];
    try {
      questionEmbedding = await embedText(question);
    } catch (embedErr) {
      console.warn('Embedding generation failed, continuing without embedding.', embedErr.message);
    }

    //Step 2: Fetch all documents
    const docs = await Document.find();

    // Step 3: Filter relevant docs
    let relevantDocs = [];
    if (questionEmbedding.length) {
      // Optional: You can implement semantic search here using cosine similarity
      relevantDocs = docs; 
    } else {
      // Fallback: simple keyword search
      relevantDocs = docs.filter(doc =>
        doc.content.toLowerCase().includes(question.toLowerCase())
      );
    }

    const context = relevantDocs.map(doc => doc.content).join('\n\n');

    // Step 4: Ask Gemini for an answer (fallback to simple message)
    let answer = `Sorry, no answer could be generated. Relevant docs count: ${relevantDocs.length}`;

    if (process.env.GEMINI_API_KEY) {
      try {
        // Using summarizeText as a proxy to generate an answer
        const prompt = `Answer the following question using the provided context.\n\nContext:\n${context}\n\nQuestion: ${question}`;
        answer = await summarizeText(prompt);
      } catch (gemErr) {
        console.warn('Gemini QA failed, returning fallback answer.', gemErr.message);
      }
    }

    res.json({
      question,
      answer,
      sources: relevantDocs.map(d => ({ id: d._id, title: d.title })),
    });
  } catch (err) {
    console.error('Error in askQuestion:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { askQuestion };
