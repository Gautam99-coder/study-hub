const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    type: {
      type: String,
      enum: ["video", "pdf", "image", "file", "link"],
      default: "link",
    },
    url: { type: String, required: true },
    tags: [{ type: String }],
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    isPinned: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: false }, // visible on public dashboard
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
