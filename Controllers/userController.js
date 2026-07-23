const User = require("../Models/user");
const {
  comparePassword,
  generateToken,
  hashPassword,
} = require("../Utils/auth");

// ==========================
// Public User Data
// ==========================
const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  mobile: user.mobile,
  regNo: user.regNo,
  role: user.role,
});

// ==========================
// Register User
// ==========================
const createUser = async (req, res) => {
  try {
    const {
      username,
      email,
      mobile,
      regNo,
      password,
      Confirmpassword,
    } = req.body;

    if (
      !username ||
      !email ||
      !mobile ||
      !password ||
      !Confirmpassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password !== Confirmpassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      username: username.trim(),
      email: normalizedEmail,
      mobile: mobile.trim(),
      regNo: regNo ? regNo.trim().toUpperCase() : undefined,
      password: hashedPassword,
      role: "user",
    });

    return res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      user: publicUser(user),
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ==========================
// Login User/Admin
// ==========================
const loginUser = async (req, res) => {
  try {
    const { email, regNo, password } = req.body;

    const identifier = (email || regNo || "").trim();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/RegNo and Password are required",
      });
    }

    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { regNo: identifier.toUpperCase() },
      ],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    const validPassword = await comparePassword(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      user: publicUser(user),
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ==========================
// Get All Users
// ==========================
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ==========================
// Add User (Admin)
// ==========================
const addUser = async (req, res) => {
  try {
    const {
      username,
      email,
      mobile,
      regNo,
      password,
      role,
    } = req.body;

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      username,
      email: email.toLowerCase(),
      mobile,
      regNo: regNo ? regNo.toUpperCase() : undefined,
      password: hashedPassword,
      role: role || "user",
    });

    return res.status(201).json({
      success: true,
      message: "User Added Successfully",
      user: publicUser(user),
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ==========================
// Update User
// ==========================
const updateUser = async (req, res) => {
  try {
    const {
      username,
      email,
      mobile,
      regNo,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        username,
        email: email.toLowerCase(),
        mobile,
        regNo: regNo ? regNo.toUpperCase() : undefined,
      },
      {
        new: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User Updated Successfully",
      user,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ==========================
// Delete User
// ==========================
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User Deleted Successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ==========================
// Change Role
// ==========================
const updateRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Role",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        role,
      },
      {
        new: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Role Updated Successfully",
      user,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  createUser,
  loginUser,
  getUsers,
  addUser,
  updateUser,
  deleteUser,
  updateRole,
};