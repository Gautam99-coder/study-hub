const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  getUserById,
  getAllUsers,
  deleteUser,
  getAdminStats,
  updateUserRole,
  forgotPassword,
  resetPassword,
  banUser,
  adminResetPassword,
  getAllGroups,
  getAllResources,
  adminDeleteGroup,
  adminDeleteResource
} = require("../controllers/userController");

// POST /api/users/forgot-password
router.post("/forgot-password", forgotPassword);

// POST /api/users/reset-password
router.post("/reset-password", resetPassword);

// POST /api/users/register
router.post("/register", registerUser);

// POST /api/users/login
router.post("/login", loginUser);

// GET /api/users/profile  (own profile)
router.get("/profile", auth, getProfile);

// PUT /api/users/profile  (update profile)
router.put("/profile", auth, updateProfile);

// GET /api/users/admin/all - Get all users (Admin)
router.get("/admin/all", auth, getAllUsers);

// GET /api/users/admin/stats - Global DB stats (Admin)
router.get("/admin/stats", auth, getAdminStats);

// GET /api/users/admin/groups - All groups (Admin)
router.get("/admin/groups", auth, getAllGroups);

// GET /api/users/admin/resources - All resources (Admin)
router.get("/admin/resources", auth, getAllResources);

// DELETE /api/users/admin/:id - Delete user (Admin)
router.delete("/admin/:id", auth, deleteUser);

// PUT /api/users/admin/:id/role - Update user role (Admin)
router.put("/admin/:id/role", auth, updateUserRole);

// PUT /api/users/admin/:id/ban - Ban/Unban user (Admin)
router.put("/admin/:id/ban", auth, banUser);

// PUT /api/users/admin/:id/reset-password - Admin reset user password
router.put("/admin/:id/reset-password", auth, adminResetPassword);

// DELETE /api/users/admin/groups/:id - Delete group (Admin)
router.delete("/admin/groups/:id", auth, adminDeleteGroup);

// DELETE /api/users/admin/resources/:id - Delete resource (Admin)
router.delete("/admin/resources/:id", auth, adminDeleteResource);

// GET /api/users/:id - Public profile
router.get("/:id", getUserById);

module.exports = router;