const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  getUserById,
} = require("../controllers/userController");

// POST /api/users/register
router.post("/register", registerUser);

// POST /api/users/login
router.post("/login", loginUser);

// GET /api/users/profile  (own profile)
router.get("/profile", auth, getProfile);

// PUT /api/users/profile  (update profile)
router.put("/profile", auth, updateProfile);

// GET /api/users/:id  (public profile)
router.get("/:id", getUserById);

module.exports = router;