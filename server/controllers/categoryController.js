const Category = require("../models/Category");

// Public: Get all categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Admin: Add or update category
exports.saveCategory = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    const { name, subCategories } = req.body;
    let cat = await Category.findOne({ name });
    if (cat) {
      cat.subCategories = subCategories;
      await cat.save();
    } else {
      cat = await Category.create({ name, subCategories });
    }
    res.json(cat);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

// Admin: Delete category
exports.deleteCategory = async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ msg: "Access denied" });
    await Category.findByIdAndDelete(req.params.id);
    res.json({ msg: "Category deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
