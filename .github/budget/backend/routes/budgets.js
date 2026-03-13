const express = require("express");
const auth = require("../middleware/auth");
const Budget = require("../models/Budget");

const router = express.Router();

// Get all budgets for user
router.get("/", auth, async (req, res) => {
  try {
    const { month } = req.query;
    let filter = { user: req.userId };

    if (month) {
      const date = new Date(month);
      const startDate = new Date(date.getFullYear(), date.getMonth(), 1);
      const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      filter.month = { $gte: startDate, $lte: endDate };
    }

    const budgets = await Budget.find(filter)
      .populate("lines.category")
      .sort({ month: -1, createdAt: -1 });

    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single budget
router.get("/:id", auth, async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id).populate("lines.category");

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create budget
router.post("/", auth, async (req, res) => {
  try {
    const { name, month, notes } = req.body;

    if (!month) {
      return res.status(400).json({ error: "Month is required" });
    }

    const budget = new Budget({
      user: req.userId,
      name: name || `Budget for ${new Date(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
      month: new Date(month),
      notes: notes || "",
      lines: [],
    });

    await budget.save();

    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add line item to budget
router.post("/:id/lines", auth, async (req, res) => {
  try {
    const { category, amount, description } = req.body;

    if (!category || !amount) {
      return res.status(400).json({ error: "Category and amount are required" });
    }

    let budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    budget.lines.push({
      category,
      amount,
      spent: 0,
      description: description || "",
    });

    await budget.save();
    await budget.populate("lines.category");

    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update budget line item
router.put("/:id/lines/:lineId", auth, async (req, res) => {
  try {
    const { amount, description } = req.body;

    let budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const line = budget.lines.id(req.params.lineId);
    if (!line) {
      return res.status(404).json({ error: "Line item not found" });
    }

    if (amount !== undefined) line.amount = amount;
    if (description !== undefined) line.description = description;

    await budget.save();
    await budget.populate("lines.category");

    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete budget line item
router.delete("/:id/lines/:lineId", auth, async (req, res) => {
  try {
    let budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    budget.lines.id(req.params.lineId).deleteOne();
    await budget.save();
    await budget.populate("lines.category");

    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update budget
router.put("/:id", auth, async (req, res) => {
  try {
    let budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const { name, notes } = req.body;

    if (name) budget.name = name;
    if (notes !== undefined) budget.notes = notes;

    await budget.save();
    await budget.populate("lines.category");

    res.json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete budget
router.delete("/:id", auth, async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await Budget.deleteOne({ _id: req.params.id });

    res.json({ message: "Budget deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
