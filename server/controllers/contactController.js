const ContactMessage = require("../models/ContactMessage");

// Public: Submit form
exports.submitMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ msg: "All fields required" });
    const newMsg = await ContactMessage.create({ name, email, message });
    res.status(201).json(newMsg);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Admin: Get all messages
exports.getMessages = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    const msgs = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(msgs);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Admin: Mark resolved
exports.toggleResolved = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ msg: "Message not found" });
    msg.resolved = !msg.resolved;
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Admin: Delete message
exports.deleteMessage = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    await ContactMessage.findByIdAndDelete(req.params.id);
    res.json({ msg: "Message deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
