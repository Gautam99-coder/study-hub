const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getCategories, saveCategory, deleteCategory } = require("../controllers/categoryController");

router.get("/", getCategories);
router.post("/", auth, saveCategory);
router.delete("/:id", auth, deleteCategory);

module.exports = router;
