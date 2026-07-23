const express = require("express");
const multer = require("multer");
const { createApplication } = require("../Controllers/applicationController");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    callback(null, ["application/pdf", "image/jpeg", "image/png"].includes(file.mimetype));
  },
});

router.post("/", upload.fields([{ name: "marksheet", maxCount: 1 }, { name: "photo", maxCount: 1 }]), createApplication);

module.exports = router;
