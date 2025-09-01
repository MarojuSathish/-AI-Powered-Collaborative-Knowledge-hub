const Document = require("../models/Document");


const getRecentActivity = async (req, res) => {
  try {
    // Fetch last 5 updated docs with creator info
    const docs = await Document.find()
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate("createdBy", "name role");

   const activity = docs.map(doc => ({
  userName: doc.lastEditedBy?.name || doc.createdBy?.name || "Someone",
  docTitle: doc.title,
  timestamp: doc.updatedAt,
}));


    res.json(activity);
  } catch (err) {
    console.error("Error fetching activity:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getRecentActivity };
