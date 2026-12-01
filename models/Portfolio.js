const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    image: {
      type: String, // Cloudinary URL
      required: true,
    },
    publicId: {
      type: String,
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
    },
    driveLink: {
      type: String,
    },
  },
  { timestamps: true }
);

portfolioSchema.index({ folderId: 1, createdAt: -1 });

module.exports = mongoose.model("Portfolio", portfolioSchema);
