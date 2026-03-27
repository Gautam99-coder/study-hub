const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  getResourceComments,
  addComment,
  deleteComment
} = require("../controllers/commentController");

// GET /api/comments/resource/:resourceId
router.get("/resource/:resourceId", getResourceComments);

// POST /api/comments/resource/:resourceId  — add comment
router.post("/resource/:resourceId", auth, addComment);

// DELETE /api/comments/:id
router.delete("/:id", auth, deleteComment);

module.exports = router;
