const mongoose = require("mongoose");

const budgetLineSchema = new mongoose.Schema({
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  spent: {
    type: Number,
    default: 0,
    min: 0,
  },
  description: {
    type: String,
    default: "",
  },
});

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      default: "Monthly Budget",
    },
    month: {
      type: Date,
      required: true,
    },
    lines: [budgetLineSchema],
    totalBudgeted: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

// Calculate totals before saving
budgetSchema.pre("save", function (next) {
  this.totalBudgeted = this.lines.reduce((sum, line) => sum + line.amount, 0);
  this.totalSpent = this.lines.reduce((sum, line) => sum + line.spent, 0);
  next();
});

module.exports = mongoose.model("Budget", budgetSchema);
