const mongoose = require("mongoose");
const Portfolio = require("../models/Portfolio");

module.exports = async (req, res) => {
  try {
    const { folderId } = req.query;

    if (folderId && !mongoose.Types.ObjectId.isValid(folderId)) {
      return res.status(400).json({ message: "Invalid folderId" });
    }

    const query = folderId ? { folderId } : {};
    const data = await Portfolio.find(query).sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    console.error("Get portfolio error:", err);
    res.status(500).json({ error: err.message });
  }
};
