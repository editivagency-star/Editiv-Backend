const Folder = require("../models/Folder");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

module.exports = async (req, res) => {
  try {
    const { name } = req.body;
    const folderId = req.params.id;

    const updateData = {};
    if (name) updateData.name = name;

    if (req.file) {
      const uploadFromBuffer = () =>
        new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "portfolio_folders" },
            (error, result) => {
              if (result) resolve(result);
              else reject(error);
            }
          );
          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });

      const result = await uploadFromBuffer();
      updateData.coverImage = result.secure_url;
    }

    const updated = await Folder.findByIdAndUpdate(
      folderId,
      updateData,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Folder not found" });
    }

    res.json(updated);
  } catch (err) {
    console.error("Update folder error:", err);
    res.status(500).json({ error: err.message });
  }
};
