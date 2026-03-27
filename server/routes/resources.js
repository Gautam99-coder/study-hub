// server/routes/resources.js
const express = require("express");
const router = express.Router();
const Resource = require("../models/Resource");
const Group = require("../models/Group");
const auth = require("../middleware/auth");

// GET /api/resources  — public resources feed (isPublic=true)
router.get("/", async (req, res) => {
  try {
    const { tag, type, search } = req.query;
    const filter = { isPublic: true };
    if (tag) filter.tags = tag;
    if (type) filter.type = type;
    if (search) filter.title = { $regex: search, $options: "i" };

    const resources = await Resource.find(filter)
      .populate("uploadedBy", "name avatar")
      .populate("group", "name")
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// GET /api/resources/group/:groupId  — resources of a group
router.get("/group/:groupId", auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) return res.status(404).json({ msg: "Group not found" });

    // Check membership
    if (!group.members.map(String).includes(req.user.id))
      return res.status(403).json({ msg: "Not a member of this group" });

    const { tag, type, search } = req.query;
    const filter = { group: req.params.groupId };
    if (tag) filter.tags = tag;
    if (type) filter.type = type;
    if (search) filter.title = { $regex: search, $options: "i" };

    const resources = await Resource.find(filter)
      .populate("uploadedBy", "name avatar")
      .sort({ isPinned: -1, createdAt: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/resources  — add resource (must be group member)
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, type, url, tags, groupId, isPublic } = req.body;
    if (!title || !url || !groupId)
      return res.status(400).json({ msg: "Title, URL and Group are required" });

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (!group.members.map(String).includes(req.user.id))
      return res.status(403).json({ msg: "Not a member of this group" });

    const resource = await Resource.create({
      title,
      description,
      type: type || "link",
      url,
      tags: tags || [],
      group: groupId,
      uploadedBy: req.user.id,
      isPublic: isPublic || false,
    });

    await resource.populate("uploadedBy", "name avatar");
    res.status(201).json(resource);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// PUT /api/resources/:id  — edit resource (owner or group admin)
router.put("/:id", auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ msg: "Resource not found" });

    const group = await Group.findById(resource.group);
    const isOwner = resource.uploadedBy.toString() === req.user.id;
    const isAdmin = group && group.admin.toString() === req.user.id;
    if (!isOwner && !isAdmin)
      return res.status(403).json({ msg: "Not authorized" });

    const { title, description, tags, isPublic } = req.body;
    if (title) resource.title = title;
    if (description !== undefined) resource.description = description;
    if (tags) resource.tags = tags;
    if (isPublic !== undefined) resource.isPublic = isPublic;

    await resource.save();
    res.json(resource);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// DELETE /api/resources/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ msg: "Resource not found" });

    const group = await Group.findById(resource.group);
    const isOwner = resource.uploadedBy.toString() === req.user.id;
    const isAdmin = group && group.admin.toString() === req.user.id;
    if (!isOwner && !isAdmin)
      return res.status(403).json({ msg: "Not authorized" });

    await resource.deleteOne();
    res.json({ msg: "Resource deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/resources/:id/like  — toggle like
router.post("/:id/like", auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ msg: "Resource not found" });

    const idx = resource.likes.map(String).indexOf(req.user.id);
    if (idx === -1) {
      resource.likes.push(req.user.id);
    } else {
      resource.likes.splice(idx, 1);
    }
    await resource.save();
    res.json({ likes: resource.likes.length, liked: idx === -1 });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// POST /api/resources/:id/pin  — toggle pin (admin only)
router.post("/:id/pin", auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ msg: "Resource not found" });

    const group = await Group.findById(resource.group);
    if (!group || group.admin.toString() !== req.user.id)
      return res.status(403).json({ msg: "Only admin can pin" });

    resource.isPinned = !resource.isPinned;
    await resource.save();
    res.json({ isPinned: resource.isPinned });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;