const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const MediaAsset = require("../models/MediaAsset");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const uploadsDir = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

router.use(authMiddleware);

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "File is required" });
    }

    const mediaAsset = await MediaAsset.create({
      filename: req.file.originalname,
      fileType: req.file.mimetype,
      fileUrl: `/uploads/${req.file.filename}`,
      label: req.body.label || "",
      owner: req.user.id
    });

    return res.status(201).json(mediaAsset);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const mediaAssets = await MediaAsset.find({ owner: req.user.id }).sort({ uploadedAt: -1 });
    return res.json(mediaAssets);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const mediaAsset = await MediaAsset.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!mediaAsset) {
      return res.status(404).json({ error: "Media asset not found" });
    }

    const storedFilename = path.basename(mediaAsset.fileUrl);
    const storedFilePath = path.join(uploadsDir, storedFilename);

    if (fs.existsSync(storedFilePath)) {
      fs.unlinkSync(storedFilePath);
    }

    return res.json({ message: "Media asset deleted successfully" });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

module.exports = router;

