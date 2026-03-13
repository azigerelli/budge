import React, { useState, useEffect } from "react";
import { budgetAPI, categoryAPI } from "./api";
import "./Dashboard.css";

const Dashboard = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedBudgetId, setSelectedBudgetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAddLineRow, setShowAddLineRow] = useState(false);
  const [showNewBudgetModal, setShowNewBudgetModal] = useState(false);
  const [newBudgetForm, setNewBudgetForm] = useState({
    name: "",
    month: new Date().toISOString().split("T")[0],
    notes: "",
  });
  const [addLineForm, setAddLineForm] = useState({
    category: "",
    amount: "",
    description: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [budgetsRes, categoriesRes] = await Promise.all([
        budgetAPI.getAll(),
        categoryAPI.getAll("expense"),
      ]);
      setBudgets(budgetsRes.data);
      setCategories(categoriesRes.data);
      if (budgetsRes.data.length > 0 && !selectedBudgetId) {
        setSelectedBudgetId(budgetsRes.data[0]._id);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const currentBudget = budgets.find((b) => b._id === selectedBudgetId);

  const handleCreateBudget = async (e) => {
    e.preventDefault();
    try {
      await budgetAPI.create(newBudgetForm);
      setNewBudgetForm({ name: "", month: "", notes: "" });
      setShowNewBudgetModal(false);
      fetchData();
    } catch (error) {
      console.error("Error creating budget:", error);
    }
  };

  const handleAddLine = async (e) => {
    e.preventDefault();
    if (!selectedBudgetId) return;
    try {
      await budgetAPI.addLine(selectedBudgetId, {
        category: addLineForm.category,
        amount: parseFloat(addLineForm.amount),
        description: addLineForm.description,
      });
      setAddLineForm({ category: "", amount: "", description: "" });
      setShowAddLineRow(false);
      fetchData();
    } catch (error) {
      console.error("Error adding line item:", error);
    }
  };

  const handleUpdateLine = async (lineId, updates) => {
    if (!selectedBudgetId) return;
    try {
      await budgetAPI.updateLine(selectedBudgetId, lineId, updates);
      fetchData();
    } catch (error) {
      console.error("Error updating line item:", error);
    }
  };

  const handleDeleteLine = async (lineId) => {
    if (!selectedBudgetId) return;
    if (window.confirm("Delete this expense category?")) {
      try {
        await budgetAPI.deleteLine(selectedBudgetId, lineId);
        fetchData();
      } catch (error) {
        console.error("Error deleting line item:", error);
      }
    }
  };

  const handleDeleteBudget = async (budgetId) => {
    if (window.confirm("Delete this entire budget?")) {
      try {
        await budgetAPI.delete(budgetId);
        if (selectedBudgetId === budgetId) {
          setSelectedBudgetId(null);
        }
        fetchData();
      } catch (error) {
        console.error("Error deleting budget:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <p>Loading...</p>
      </div>
    );
  }

  const totalBudgeted = currentBudget?.totalBudgeted || 0;
  const totalSpent = currentBudget?.totalSpent || 0;
  const remaining = totalBudgeted - totalSpent;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Budget Dashboard</h1>
      </header>

      <main style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 24px" }}>
        {/* Budget Selection Tabs */}
        <div className="budget-selector">
          <div className="budget-tabs">
            {budgets.map((budget) => (
              <button
                key={budget._id}
                className={`budget-tab ${
                  selectedBudgetId === budget._id ? "active" : ""
                }`}
                onClick={() => setSelectedBudgetId(budget._id)}
              >
                {budget.name}
              </button>
            ))}
            <button
              className="new-budget-btn"
              onClick={() => setShowNewBudgetModal(true)}
            >
              + New Budget
            </button>
          </div>
          {currentBudget && (
            <button
              className="delete-budget-btn"
              onClick={() => handleDeleteBudget(currentBudget._id)}
            >
              Delete Budget
            </button>
          )}
        </div>

        {/* New Budget Modal */}
        {showNewBudgetModal && (
          <div className="modal-overlay" onClick={() => setShowNewBudgetModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Create New Budget</h2>
              <form onSubmit={handleCreateBudget}>
                <div className="form-group">
                  <label>Budget Name</label>
                  <input
                    type="text"
                    placeholder="e.g., March 2026 Budget"
                    value={newBudgetForm.name}
                    onChange={(e) =>
                      setNewBudgetForm({
                        ...newBudgetForm,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Month</label>
                  <input
                    type="date"
                    value={newBudgetForm.month}
                    onChange={(e) =>
                      setNewBudgetForm({
                        ...newBudgetForm,
                        month: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea
                    placeholder="Optional notes"
                    value={newBudgetForm.notes}
                    onChange={(e) =>
                      setNewBudgetForm({
                        ...newBudgetForm,
                        notes: e.target.value,
                      })
                    }
                    rows="3"
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="save-btn">
                    Create Budget
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowNewBudgetModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {currentBudget ? (
          <>
            {/* Budget Stats */}
            <div className="stats-grid">
              <div className="stat-card budgeted">
                <h3>Total Budgeted</h3>
                <p>${totalBudgeted.toFixed(2)}</p>
              </div>
              <div className="stat-card spent">
                <h3>Total Spent</h3>
                <p>${totalSpent.toFixed(2)}</p>
              </div>
              <div className="stat-card remaining">
                <h3>Remaining</h3>
                <p className={remaining < 0 ? "negative" : ""}>
                  ${remaining.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Add Category Button */}
            <div className="button-group">
              <button
                className="add-category"
                onClick={() => setShowAddLineRow(true)}
              >
                + Add Expense Category
              </button>
            </div>

            {/* Categories Table */}
            <table className="budget-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Budgeted</th>
                  <th>Spent</th>
                  <th>Remaining</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Add Line Row */}
                {showAddLineRow && (
                  <tr className="add-budget-row">
                    <td>
                      <select
                        value={addLineForm.category}
                        onChange={(e) =>
                          setAddLineForm({
                            ...addLineForm,
                            category: e.target.value,
                          })
                        }
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat._id} value={cat._id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        value={addLineForm.amount}
                        onChange={(e) =>
                          setAddLineForm({
                            ...addLineForm,
                            amount: e.target.value,
                          })
                        }
                        placeholder="0.00"
                        required
                      />
                    </td>
                    <td colspan="3">
                      <input
                        type="text"
                        value={addLineForm.description}
                        onChange={(e) =>
                          setAddLineForm({
                            ...addLineForm,
                            description: e.target.value,
                          })
                        }
                        placeholder="Optional description"
                      />
                    </td>
                    <td className="action-cells">
                      <button
                        className="save-btn"
                        onClick={handleAddLine}
                        title="Save"
                      >
                        ✓
                      </button>
                      <button
                        className="cancel-btn"
                        onClick={() => setShowAddLineRow(false)}
                        title="Cancel"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                )}

                {/* Line Item Rows */}
                {currentBudget.lines.map((line) => {
                  const spent = line.spent || 0;
                  const remaining = line.amount - spent;
                  const progress = (spent / line.amount) * 100;

                  return (
                    <tr key={line._id}>
                      <td>{line.category?.name || "Unknown"}</td>
                      <td className="amount">${line.amount.toFixed(2)}</td>
                      <td className="amount spent-amount">${spent.toFixed(2)}</td>
                      <td
                        className={`amount ${
                          remaining < 0 ? "over-budget" : ""
                        }`}
                      >
                        ${remaining.toFixed(2)}
                      </td>
                      <td>
                        <div className="progress-container">
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${Math.min(progress, 100)}%`,
                              }}
                            ></div>
                          </div>
                          <span className="progress-text">
                            {progress.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteLine(line._id)}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {currentBudget.lines.length === 0 && (
              <div className="empty-state">
                <p>No expense categories yet. Add one to get started!</p>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p>No budgets created. Create one to get started!</p>
            <button
              className="add-category"
              onClick={() => setShowNewBudgetModal(true)}
            >
              Create Your First Budget
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
