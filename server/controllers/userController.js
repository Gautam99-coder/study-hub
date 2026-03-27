const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const Otp = require("../models/Otp");

const sendOTP = async (email, otp) => {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        },
        tls: { rejectUnauthorized: false }
      });

      await transporter.sendMail({
        from: `"Study Hub 🎓" <${process.env.SMTP_USER}>`,
        to: email,
        subject: '🔐 Your Password Reset OTP - Study Hub',
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0f0f1a;border-radius:16px;border:1px solid #2d2d4e;color:#e2e8f0">
            <h2 style="color:#a78bfa;margin-bottom:8px">Study<span style="color:#60a5fa">Hub</span></h2>
            <h3 style="margin-bottom:4px">Password Reset Request</h3>
            <p style="color:#94a3b8;margin-bottom:24px">Use the OTP below to reset your password. It expires in <strong>10 minutes</strong>.</p>
            <div style="background:#1e1e3a;border:1px solid #4c1d95;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px">
              <p style="color:#94a3b8;font-size:13px;margin-bottom:8px">Your One-Time Password</p>
              <h1 style="letter-spacing:16px;color:#a78bfa;font-size:2.5rem;margin:0">${otp}</h1>
            </div>
            <p style="color:#64748b;font-size:12px">If you did not request this, please ignore this email. Do not share this OTP with anyone.</p>
          </div>
        `
      });
      console.log(`✅ OTP email sent to ${email}`);
    } catch (err) {
      console.error('❌ Email error:', err.message);
      console.log(`\n[FALLBACK] OTP for ${email}: ${otp}\n`);
    }
  } else {
    console.log(`\n============================\n[DEV MODE] OTP for ${email}: ${otp}\n============================\n`);
  }
};


// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await Otp.deleteMany({ email });
    await Otp.create({ email, otp });
    
    await sendOTP(email, otp);
    res.json({ msg: "OTP sent to email" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ msg: "All fields required" });

    const record = await Otp.findOne({ email, otp });
    if (!record) return res.status(400).json({ msg: "Invalid or expired OTP" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    await Otp.deleteMany({ email });
    res.json({ msg: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Register user
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ msg: "All fields are required" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "Email already registered" });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, bio: user.bio, semester: user.semester, role: user.role },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 11000) return res.status(400).json({ msg: "Email already exists" });
    res.status(500).json({ msg: "Server error" });
  }
};

// Login user
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ msg: "All fields are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, bio: user.bio, semester: user.semester, role: user.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get own profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, semester, streamCategory, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, bio, semester, streamCategory, avatar },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Get public profile
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -email");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// ADMIN: Get all users
exports.getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// ADMIN: Delete user
exports.deleteUser = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    
    // Check if trying to delete self
    if (req.user.id === req.params.id) {
      return res.status(400).json({ msg: "Cannot delete your own admin account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ msg: "User not found" });
    
    // Note: cascade deletion of groups/resources for this user could be added here
    res.json({ msg: "User deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// ADMIN: Update user role
exports.updateUserRole = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) return res.status(400).json({ msg: "Invalid role" });
    
    if (req.user.id === req.params.id) {
      return res.status(400).json({ msg: "Cannot change your own role" });
    }
    
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json({ msg: "Role updated", user });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// ADMIN: Get stats
exports.getAdminStats = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    
    const Group = require("../models/Group");
    const Resource = require("../models/Resource");
    
    const userCount = await User.countDocuments();
    const groupCount = await Group.countDocuments();
    const resourceCount = await Resource.countDocuments();
    
    res.json({ users: userCount, groups: groupCount, resources: resourceCount });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// ADMIN: Ban / Unban user
exports.banUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
    if (req.user.id === req.params.id) return res.status(400).json({ msg: 'Cannot ban yourself' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    user.isBanned = !user.isBanned;
    await user.save();
    res.json({ msg: user.isBanned ? 'User banned' : 'User unbanned', isBanned: user.isBanned });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// ADMIN: Reset user password
exports.adminResetPassword = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ msg: 'Password must be at least 6 characters' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ msg: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// ADMIN: Get all groups
exports.getAllGroups = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
    const Group = require('../models/Group');
    const groups = await Group.find().populate('admin', 'name email').sort({ createdAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// ADMIN: Get all resources
exports.getAllResources = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
    const Resource = require('../models/Resource');
    const resources = await Resource.find()
      .populate('uploadedBy', 'name email')
      .populate('group', 'name')
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// ADMIN: Delete group
exports.adminDeleteGroup = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
    const Group = require('../models/Group');
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) return res.status(404).json({ msg: 'Group not found' });
    res.json({ msg: 'Group deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// ADMIN: Delete resource
exports.adminDeleteResource = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
    const Resource = require('../models/Resource');
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ msg: 'Resource not found' });
    res.json({ msg: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};