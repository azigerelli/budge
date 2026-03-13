const express = require("express");
const auth = require("../middleware/auth");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");

const router = express.Router();

// Get all transactions for user
router.get("/", auth, async (req, res) => {
  try {
    const { type, startDate, endDate, category } = req.query;
    let filter = { user: req.userId };

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter)
      .populate("category")
      .sort({ date: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get transaction stats
router.get("/stats/summary", auth, async (req, res) => {
  try {
    const currentMonth = new Date();
    const startOfMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1,
    );
    const endOfMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0,
    );

    const expenses = await Transaction.find({
      user: req.userId,
      type: "expense",
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const income = await Transaction.find({
      user: req.userId,
      type: "income",
      date: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);

    res.json({
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      transactionCount: expenses.length + income.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create transaction
router.post("/", auth, async (req, res) => {
  try {
    const { category, amount, type, description, date, paymentMethod } =
      req.body;

    if (!category || !amount || !type) {
      return res
        .status(400)
        .json({ error: "Category, amount, and type are required" });
    }

    if (!["expense", "income"].includes(type)) {
      return res.status(400).json({ error: "Type must be expense or income" });
    }

    const transaction = new Transaction({
      user: req.userId,
      category,
      amount,
      type,
      description,
      date: date ? new Date(date) : new Date(),
      paymentMethod,
    });

    await transaction.save();

    // Update budget spent if it's an expense
    if (type === "expense") {
      const transactionDate = transaction.date;
      const startOfMonth = new Date(
        transactionDate.getFullYear(),
        transactionDate.getMonth(),
        1,
      );
      const endOfMonth = new Date(
        transactionDate.getFullYear(),
        transactionDate.getMonth() + 1,
        0,
      );

      const budget = await Budget.findOne({
        user: req.userId,
        category,
        month: { $gte: startOfMonth, $lte: endOfMonth },
      });

      if (budget) {
        budget.spent += amount;
        await budget.save();
      }
    }

    await transaction.populate("category");

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update transaction
router.put("/:id", auth, async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    if (transaction.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const { category, amount, type, description, date, paymentMethod } =
      req.body;

    if (category) transaction.category = category;
    if (amount) transaction.amount = amount;
    if (type) transaction.type = type;
    if (description !== undefined) transaction.description = description;
    if (date) transaction.date = new Date(date);
    if (paymentMethod) transaction.paymentMethod = paymentMethod;

    await transaction.save();
    await transaction.populate("category");

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete transaction
router.delete("/:id", auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    if (transaction.user.toString() !== req.userId) {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Update budget if it's an expense
    if (transaction.type === "expense") {
      const transactionDate = transaction.date;
      const startOfMonth = new Date(
        transactionDate.getFullYear(),
        transactionDate.getMonth(),
        1,
      );
      const endOfMonth = new Date(
        transactionDate.getFullYear(),
        transactionDate.getMonth() + 1,
        0,
      );

      const budget = await Budget.findOne({
        user: req.userId,
        category: transaction.category,
        month: { $gte: startOfMonth, $lte: endOfMonth },
      });

      if (budget) {
        budget.spent -= transaction.amount;
        await budget.save();
      }
    }

    await Transaction.deleteOne({ _id: req.params.id });

    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
