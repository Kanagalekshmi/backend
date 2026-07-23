const express = require("express");
const router = express.Router();

const {
  createUser,
  loginUser,
  getUsers,
  addUser,
  updateUser,
  deleteUser,
  updateRole,
} = require("../Controllers/userController");

const verifyToken = require("../Middleware/authMiddleware");
const requireAdmin = require("../Middleware/requireAdmin");


// ====================================
// Public Routes
// ====================================

// Register User
router.post("/", createUser);

// Login User/Admin
router.post("/login", loginUser);


// ====================================
// Admin Protected Routes
// ====================================

// Get All Users
router.get("/", verifyToken, requireAdmin, getUsers);

// Add New User
router.post("/add", verifyToken, requireAdmin, addUser);

// Update User Details
router.put("/:id", verifyToken, requireAdmin, updateUser);

// Change User Role
router.put("/role/:id", verifyToken, requireAdmin, updateRole);

// Delete User
router.delete("/:id", verifyToken, requireAdmin, deleteUser);

module.exports = router;