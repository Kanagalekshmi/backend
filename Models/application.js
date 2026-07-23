const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
  fileName: { type: String },
  contentType: { type: String },
  data: { type: Buffer },
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  fatherName: { type: String, required: true, trim: true },
  motherName: { type: String, trim: true },
  dob: { type: Date, required: true },
  gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
  course: { type: String, required: true, trim: true },
  school: { type: String, required: true, trim: true },
  percentage: { type: Number, required: true, min: 0, max: 100 },
  marksheet: fileSchema,
  photo: fileSchema,
}, { timestamps: true });

module.exports = mongoose.model("Application", applicationSchema);
