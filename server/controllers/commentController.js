const Comment = require("../models/Comment");

exports.getResourceComments = async (req, res) => {
  try {
    const comments = await Comment.find({ resource: req.params.resourceId })
      .populate("author", "name avatar")
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.addComment = async (req, res) => {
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
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ msg: "Comment not found" });
    if (comment.author.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ msg: "Not authorized" });
    await comment.deleteOne();
    res.json({ msg: "Comment deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
