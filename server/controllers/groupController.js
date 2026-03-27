const { v4: uuidv4 } = require("uuid");
const Group = require("../models/Group");
const jwt = require("jsonwebtoken");

exports.getGroups = async (req, res) => {
  try {
    const { search, semester, streamCategory, subCategory } = req.query;
    let query = { type: "public" };

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    if (semester) {
      query.semester = semester;
    }
    if (streamCategory) {
      query.streamCategory = streamCategory;
    }
    if (subCategory) {
      query.subCategory = subCategory;
    }

    const groups = await Group.find(query)
      .populate("admin", "name avatar")
      .sort({ updatedAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id })
      .populate("admin", "name avatar")
      .sort({ updatedAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("admin", "name avatar")
      .populate("members", "name avatar")
      .populate("joinRequests", "name avatar");
    if (!group) return res.status(404).json({ msg: "Group not found" });

    // Optional user parsing if token is sent
    let userId = null;
    let userRole = null;
    const authHeader = req.header("x-auth-token") || req.header("Authorization");
    const token = authHeader ? authHeader.replace("Bearer ", "") : null;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
        userRole = decoded.role;
      } catch (err) {}
    }

    const groupObj = group.toObject();
    
    // Privacy and states
    const isAdmin = userId && (group.admin._id.toString() === userId || userRole === "admin");
    const isMember = userId && group.members.some(m => m._id.toString() === userId);
    const hasRequested = userId && group.joinRequests.some(r => r._id.toString() === userId);

    if (!isAdmin && !isMember) {
      groupObj.accessCode = undefined;
    }

    if (!isAdmin) {
      groupObj.joinRequests = undefined; 
      groupObj.isPending = hasRequested || false;
    }

    res.json(groupObj);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.createGroup = async (req, res) => {
  try {
    const { name, description, type, tags, semester, streamCategory, subCategory, coverImage } = req.body;
    if (!name) return res.status(400).json({ msg: "Group name is required" });

    const isPrivate = type === "private";
    const code = isPrivate ? uuidv4().slice(0, 8).toUpperCase() : "";

    const group = await Group.create({
      name,
      description,
      type: isPrivate ? "private" : "public",
      accessCode: code,
      tags: tags || [],
      semester: semester || "",
      streamCategory: streamCategory || "",
      subCategory: subCategory || "",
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
};

exports.updateGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ msg: "Only group admin or super admin can update" });

    const { name, description, tags, semester, streamCategory, subCategory, coverImage } = req.body;
    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (tags) group.tags = tags;
    if (semester !== undefined) group.semester = semester;
    if (streamCategory !== undefined) group.streamCategory = streamCategory;
    if (subCategory !== undefined) group.subCategory = subCategory;
    if (coverImage !== undefined) group.coverImage = coverImage;

    await group.save();
    res.json(group);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ msg: "Only group admin or super admin can delete" });
    await group.deleteOne();
    res.json({ msg: "Group deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.joinGroup = async (req, res) => {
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
};

exports.leaveGroup = async (req, res) => {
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
};

exports.removeUser = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ msg: "Only group admin or super admin can remove users" });

    const { userId } = req.body;
    if (!userId) return res.status(400).json({ msg: "User ID required" });
    if (group.admin.toString() === userId) 
      return res.status(400).json({ msg: "Admin cannot be removed" });

    group.members = group.members.filter((m) => m.toString() !== userId);
    await group.save();
    res.json({ msg: "User removed successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.requestJoin = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    
    // Only applies to private groups
    if (group.type !== "private") {
      return res.status(400).json({ msg: "Public groups can be joined directly" });
    }

    if (group.members.map(String).includes(req.user.id))
      return res.status(400).json({ msg: "Already a member" });

    if (group.joinRequests.map(String).includes(req.user.id))
      return res.status(400).json({ msg: "Request already pending" });

    group.joinRequests.push(req.user.id);
    await group.save();
    res.json({ msg: "Request sent successfully", isPending: true });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.acceptRequest = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ msg: "Only group admin or super admin can accept requests" });

    const { userId } = req.body;
    if (!userId) return res.status(400).json({ msg: "User ID required" });

    if (!group.joinRequests.map(String).includes(userId)) {
      return res.status(400).json({ msg: "No pending request from this user" });
    }

    group.joinRequests = group.joinRequests.filter((r) => r.toString() !== userId);
    if (!group.members.map(String).includes(userId)) {
      group.members.push(userId);
    }
    
    await group.save();
    res.json({ msg: "Request accepted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

exports.rejectRequest = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.admin.toString() !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ msg: "Only group admin or super admin can reject requests" });

    const { userId } = req.body;
    if (!userId) return res.status(400).json({ msg: "User ID required" });

    group.joinRequests = group.joinRequests.filter((r) => r.toString() !== userId);
    await group.save();
    res.json({ msg: "Request rejected" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
