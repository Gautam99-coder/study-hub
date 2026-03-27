// server/routes/messages.js
const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const Group = require("../models/Group");
const auth = require("../middleware/auth");

// GET /api/messages/group/:groupId  — last 50 messages
router.get("/group/:groupId", auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (!group.members.map(String).includes(req.user.id))
      return res.status(403).json({ msg: "Not a member" });

    const messages = await Message.find({ group: req.params.groupId })
      .populate("sender", "name avatar")
      .sort({ createdAt: 1 })
      .limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
