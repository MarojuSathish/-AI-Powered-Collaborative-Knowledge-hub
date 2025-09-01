const Document = require('../models/Document');
const { summarizeText, generateTags } = require('../services/geminiService');

//Create a new document
const createDoc = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    let summary = '';
    let tags = [];
    try {
      summary = await summarizeText(content);
      tags = await generateTags(content);
    } catch (aiErr) {
      console.warn('AI summarization/tagging failed:', aiErr.message);
    }

    const doc = await Document.create({
      title,
      content,
      summary,
      tags,
      createdBy: req.user._id,
      versions: [{ content, editedBy: req.user._id }]
    });

    res.status(201).json(doc);
  } catch (err) {
    console.error('createDoc error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

//Get all documents
const getDocs = async (req, res) => {
  try {
    const docs = await Document.find()
      .populate('createdBy', 'email')
      .populate('versions.editedBy', 'email');
    res.json(docs);
  } catch (err) {
    console.error('getDocs error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single document
const getDoc = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id)
      .populate('createdBy', 'email')
      .populate('versions.editedBy', 'email');

    if (!doc) return res.status(404).json({ message: 'Document not found' });
    res.json(doc);
  } catch (err) {
    console.error('getDoc error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

//Update document (adds new version + refresh AI)
const updateDoc = async (req, res) => {
  try {
    const { title, content } = req.body;
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    if (req.user.role !== 'admin' && doc.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (title) doc.title = title;
    if (content) {
      doc.content = content;
      doc.versions.push({ content, editedBy: req.user._id });

      try {
        doc.summary = await summarizeText(content);
        doc.tags = await generateTags(content);
      } catch (aiErr) {
        console.warn('AI summarization/tagging failed on update:', aiErr.message);
      }
    }

    doc.updatedAt = Date.now();
    await doc.save();

    res.json(doc);
  } catch (err) {
    console.error('updateDoc error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete document
const deleteDoc = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const userId = req.user._id?.toString() || req.user.id?.toString();

    if (req.user.role !== 'admin' && doc.createdBy.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this document' });
    }

    await doc.deleteOne();
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error('deleteDoc error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


module.exports = {
  createDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
};
