const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  getPublicResources,
  getGroupResources,
  addResource,
  updateResource,
  deleteResource,
  toggleLikeResource,
  togglePinResource
} = require("../controllers/resourceController");

// GET /api/resources — public resources feed (isPublic=true)
router.get("/", getPublicResources);

// GET /api/resources/group/:groupId — resources of a group
router.get("/group/:groupId", auth, getGroupResources);

// POST /api/resources — add resource (must be group member)
router.post("/", auth, addResource);

// PUT /api/resources/:id — edit resource (owner or group admin)
router.put("/:id", auth, updateResource);

// DELETE /api/resources/:id
router.delete("/:id", auth, deleteResource);

// POST /api/resources/:id/like — toggle like
router.post("/:id/like", auth, toggleLikeResource);

// POST /api/resources/:id/pin — toggle pin (admin only)
router.post("/:id/pin", auth, togglePinResource);

module.exports = router;