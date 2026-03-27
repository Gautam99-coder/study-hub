// server/routes/comments.js
const express = require("express");
const router = express.Router();
const Comment = require("../models/Comment");
const auth = require("../middleware/auth");

// GET /api/comments/resource/:resourceId
router.get("/resource/:resourceId", async (req, res) => {
  try {
    const comments = await Comment.find({ resource: req.params.resourceId })
      .populate("author", "name avatar")
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/comments/resource/:resourceId  — add comment
router.post("/resource/:resourceId", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ msg: "Comment text required" });

    const comment = await Comment.create({
      resource: req.params.resourceId,
      author: req.user.id,
      text: text.trim(),
    });
    await comment.populate("author", "name avatar");
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// DELETE /api/comments/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ msg: "Comment not found" });
    if (comment.author.toString() !== req.user.id)
      return res.status(403).json({ msg: "Not authorized" });
    await comment.deleteOne();
    res.json({ msg: "Comment deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
