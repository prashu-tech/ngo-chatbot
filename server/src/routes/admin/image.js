import express from 'express';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../../config/cloudinary.js';
import { authenticateAdmin } from "../../middlewares/adminAuth.js";

const router = express.Router();

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'chatbot-images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ quality: 80, crop: "limit" }]
  }
});

const upload = multer({ storage });

router.use(authenticateAdmin);

// Upload single image
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file || !req.file.path) {
    return res.status(400).json({ success: false, message: "No image uploaded" });
  }
  res.json({
    success: true,
    url: req.file.path // This is the Cloudinary public URL
  });
});

export default router;
