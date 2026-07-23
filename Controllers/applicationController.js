const Application = require("../Models/application");

const toStoredFile = (file) =>
  file
    ? {
        fileName: file.originalname,
        contentType: file.mimetype,
        data: file.buffer,
      }
    : undefined;

const createApplication = async (req, res) => {
  try {
    const requiredFields = [
      "fullName",
      "fatherName",
      "dob",
      "gender",
      "email",
      "mobile",
      "address",
      "state",
      "city",
      "pincode",
      "course",
      "school",
      "percentage",
    ];

    const missingField = requiredFields.find((field) => !req.body[field]);
    if (missingField) {
      return res.status(400).json({ message: `${missingField} is required` });
    }

    const application = await Application.create({
      fullName: req.body.fullName,
      fatherName: req.body.fatherName,
      motherName: req.body.motherName || "",
      dob: req.body.dob ? new Date(req.body.dob) : null,
      gender: req.body.gender,
      email: req.body.email,
      mobile: req.body.mobile,
      address: req.body.address,
      state: req.body.state,
      city: req.body.city,
      pincode: req.body.pincode,
      course: req.body.course,
      school: req.body.school,
      percentage: Number(req.body.percentage),
      marksheet: toStoredFile(req.files?.marksheet?.[0]),
      photo: toStoredFile(req.files?.photo?.[0]),
    });

    return res.status(201).json({ message: "Application submitted successfully", applicationId: application._id });
  } catch (error) {
    console.error("createApplication error", error);
    return res.status(500).json({ message: "Unable to submit application", error: error.message });
  }
};

module.exports = { createApplication };
