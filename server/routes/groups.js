const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  getGroups,
  getMyGroups,
  getGroupById,
  createGroup,
  updateGroup,
  deleteGroup,
  joinGroup,
  leaveGroup,
  removeUser,
  requestJoin,
  acceptRequest,
  rejectRequest
} = require("../controllers/groupController");

// GET /api/groups — public groups (search/filter)
router.get("/", getGroups);

// GET /api/groups/my — groups user has joined
router.get("/my", auth, getMyGroups);

// GET /api/groups/:id — group detail
router.get("/:id", getGroupById);

// POST /api/groups — create group (auth required)
router.post("/", auth, createGroup);

// PUT /api/groups/:id — update group (admin only)
router.put("/:id", auth, updateGroup);

// DELETE /api/groups/:id — delete group (admin only)
router.delete("/:id", auth, deleteGroup);

// POST /api/groups/:id/join — join a group
router.post("/:id/join", auth, joinGroup);

// POST /api/groups/:id/leave — leave a group
router.post("/:id/leave", auth, leaveGroup);

// POST /api/groups/:id/removeUser — remove user from group (admin only)
router.post("/:id/removeUser", auth, removeUser);

// POST /api/groups/:id/requestJoin — request to join private group
router.post("/:id/requestJoin", auth, requestJoin);

// POST /api/groups/:id/acceptRequest — accept join request (admin only)
router.post("/:id/acceptRequest", auth, acceptRequest);

// POST /api/groups/:id/rejectRequest — reject join request (admin only)
router.post("/:id/rejectRequest", auth, rejectRequest);

module.exports = router;