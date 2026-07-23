const Contact = require("../Models/contact");

const createContact = async (req, res) => {
  try {
    const { name, email, mobile, subject, message } = req.body;

    if (!name || !email || !mobile || !subject || !message) {
      return res.status(400).json({
        message: "Please fill all fields",
      });
    }

    const contact = await Contact.create({
      name,
      email,
      mobile,
      subject,
      message,
    });

    res.status(201).json({
      message: "Enquiry Submitted Successfully",
      contact,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = { createContact };
