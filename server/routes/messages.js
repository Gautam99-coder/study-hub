const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getGroupMessages } = require("../controllers/messageController");

// GET /api/messages/group/:groupId  — last 50 messages
router.get("/group/:groupId", auth, getGroupMessages);

module.exports = router;
