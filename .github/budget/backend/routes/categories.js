const express = require("express");
const auth = require("../middleware/auth");
const Category = require("../models/Category");

const router = express.Router();

// Get all categories for user
router.get("/", auth, async (req, res) => {
  try {
    const { type } = req.query;
    let filter = { user: req.userId };

    if (type) filter.type = type;

    const categories = await Category.find(filter).sort({ name: 1 });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create category
router.post("/", auth, async (req, res) => {
  try {
    const { name, type, color, icon } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: "Name and type are required" });
    }

    const category = new Category({
      user: req.userId,
      name,
      type,
      color: color || "#0ea5e9",
      icon: icon || "📌",
    });

    await category.save();

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update category
router.put("/:id", auth, async (req, res) => {
  try {
    let category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (category.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const { name, type, color, icon } = req.body;

    if (name) category.name = name;
    if (type) category.type = type;
    if (color) category.color = color;
    if (icon) category.icon = icon;

    await category.save();

    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete category
router.delete("/:id", auth, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (category.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await Category.deleteOne({ _id: req.params.id });

    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
