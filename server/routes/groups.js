// server/routes/groups.js
const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const Group = require("../models/Group");
const auth = require("../middleware/auth");

// GET /api/groups  — public groups (search/filter)
router.get("/", async (req, res) => {
  try {
    const { search, tag, semester } = req.query;
    const filter = {};
    if (search) filter.name = { $regex: search, $options: "i" };
    if (tag) filter.tags = tag;
    if (semester) filter.semester = semester;

    const groups = await Group.find(filter)
      .populate("admin", "name avatar")
      .sort({ updatedAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// GET /api/groups/my  — groups user has joined
router.get("/my", auth, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id })
      .populate("admin", "name avatar")
      .sort({ updatedAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// GET /api/groups/:id  — group detail
router.get("/:id", async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("admin", "name avatar")
      .populate("members", "name avatar");
    if (!group) return res.status(404).json({ msg: "Group not found" });

    // Hide accessCode for non-members
    const groupObj = group.toObject();
    groupObj.accessCode = undefined;
    res.json(groupObj);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/groups  — create group (auth required)
router.post("/", auth, async (req, res) => {
  try {
    const { name, description, type, tags, semester, coverImage, accessCode } = req.body;
    if (!name) return res.status(400).json({ msg: "Group name is required" });

    const isPrivate = type === "private";
    const code = isPrivate
      ? (accessCode && accessCode.trim() !== "" ? accessCode.trim() : uuidv4().slice(0, 8).toUpperCase())
      : "";

    const group = await Group.create({
      name,
      description,
      type: isPrivate ? "private" : "public",
      accessCode: code,
      tags: tags || [],
      semester: semester || "",
      coverImage: coverImage || "",
      admin: req.user.id,
      members: [req.user.id],
    });

    await group.populate("admin", "name avatar");
    res.status(201).json({ ...group.toObject(), accessCode: isPrivate ? code : undefined });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// PUT /api/groups/:id  — update group (admin only)
router.put("/:id", auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id)
      return res.status(403).json({ msg: "Only admin can update" });

    const { name, description, tags, semester, coverImage } = req.body;
    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (tags) group.tags = tags;
    if (semester !== undefined) group.semester = semester;
    if (coverImage !== undefined) group.coverImage = coverImage;

    await group.save();
    res.json(group);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// DELETE /api/groups/:id  — delete group (admin only)
router.delete("/:id", auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id)
      return res.status(403).json({ msg: "Only admin can delete" });
    await group.deleteOne();
    res.json({ msg: "Group deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/groups/:id/join  — join a group
router.post("/:id/join", auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });

    if (group.members.map(String).includes(req.user.id))
      return res.status(400).json({ msg: "Already a member" });

    if (group.type === "private") {
      const { accessCode } = req.body;
      if (!accessCode || accessCode.trim() !== group.accessCode)
        return res.status(403).json({ msg: "Invalid access code" });
    }

    group.members.push(req.user.id);
    await group.save();
    res.json({ msg: "Joined successfully", groupId: group._id });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/groups/:id/leave  — leave a group
router.post("/:id/leave", auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() === req.user.id)
      return res.status(400).json({ msg: "Admin cannot leave the group. Delete it instead." });

    group.members = group.members.filter((m) => m.toString() !== req.user.id);
    await group.save();
    res.json({ msg: "Left group" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;