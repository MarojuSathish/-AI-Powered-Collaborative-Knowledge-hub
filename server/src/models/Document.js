const mongoose = require('mongoose');


const versionSchema = new mongoose.Schema({
content: String,
updatedAt: { type: Date, default: Date.now },
editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});


const documentSchema = new mongoose.Schema({
title: { type: String, required: true },
content: { type: String, required: true },
tags: { type: [String], default: [] },
summary: { type: String, default: '' },
createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
versions: { type: [versionSchema], default: [] }
}, { timestamps: true });


module.exports = mongoose.model('Document', documentSchema);