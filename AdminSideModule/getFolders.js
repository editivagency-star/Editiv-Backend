const Folder = require("../models/Folder");

module.exports = async (req, res) => {
  try {
    const data = await Folder.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "portfolios",
          localField: "_id",
          foreignField: "folderId",
          as: "_items",
        },
      },
      { $addFields: { projectCount: { $size: "$_items" } } },
      { $project: { _items: 0 } },
    ]);
    res.json(data);
  } catch (err) {
    console.error("Get folders error:", err);
    res.status(500).json({ error: err.message });
  }
};
