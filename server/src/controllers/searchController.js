const Document = require('../models/Document');
const { embedText } = require('../services/embeddingService');


// Simple keyword search
const keywordSearch = async (req, res) => {
try {
const { q } = req.query;
if (!q) return res.status(400).json({ message: 'Query required' });
const docs = await Document.find({
$or: [
{ title: new RegExp(q, 'i') },
{ content: new RegExp(q, 'i') },
{ tags: new RegExp(q, 'i') }
]
}).populate('createdBy', 'name email');
res.json(docs);
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


// Semantic search using embeddings (naive cosine similarity)
function cosineSim(a, b) {
const dot = a.reduce((sum, v, i) => sum + v * (b[i] || 0), 0);
const magA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
const magB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));
return magA && magB ? dot / (magA * magB) : 0;
}


const semanticSearch = async (req, res) => {
try {
const { q } = req.body;
if (!q) return res.status(400).json({ message: 'Query required' });


const queryEmbedding = await embedText(q);
if (!queryEmbedding.length) return res.status(500).json({ message: 'Embedding unavailable' });


const docs = await Document.find();
const scored = [];
for (let d of docs) {
const contentEmb = await embedText(d.content.slice(0, 1000)); // embed partial content
if (contentEmb.length) {
const score = cosineSim(queryEmbedding, contentEmb);
scored.push({ doc: d, score });
}
}


scored.sort((a, b) => b.score - a.score);
res.json(scored.map(s => ({ ...s.doc.toObject(), score: s.score })));
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


module.exports = { keywordSearch, semanticSearch };