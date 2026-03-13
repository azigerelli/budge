import React, { useState, useEffect } from "react";
import { transactionAPI, categoryAPI } from "./api";
import "./Transactions.css";

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddRow, setShowAddRow] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [activeTab, setActiveTab] = useState("transactions");
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    transactionCount: 0,
  });

  const [formData, setFormData] = useState({
    category: "",
    amount: "",
    type: "expense",
    description: "",
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "credit_card",
    card: "",
  });

  const [cards, setCards] = useState([
    {
      id: 1,
      name: "Chase Sapphire",
      alias: "Primary",
      lastFour: "4242",
      balance: 2500,
    },
    {
      id: 2,
      name: "American Express",
      alias: "Travel",
      lastFour: "3782",
      balance: 1200,
    },
  ]);

  const [showCardForm, setShowCardForm] = useState(false);
  const [cardFormData, setCardFormData] = useState({
    name: "",
    alias: "",
    lastFour: "",
    dueDate: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = filterType !== "all" ? { type: filterType } : {};

      const [transRes, statsRes, catRes] = await Promise.all([
        transactionAPI.getAll(params),
        transactionAPI.getStats(),
        categoryAPI.getAll(),
      ]);

      setTransactions(transRes.data);
      setStats(statsRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await transactionAPI.create(formData);
      setFormData({
        category: "",
        amount: "",
        type: "expense",
        description: "",
        date: new Date().toISOString().split("T")[0],
        paymentMethod: "credit_card",
        card: "",
      });
      setShowAddRow(false);
      fetchData();
    } catch (error) {
      console.error("Error creating transaction:", error);
    }
  };

  const handleCardSubmit = async (e) => {
    e.preventDefault();
    const newCard = {
      id: cards.length + 1,
      ...cardFormData,
      balance: 0,
    };
    setCards([...cards, newCard]);
    setCardFormData({
      name: "",
      alias: "",
      lastFour: "",
      dueDate: "",
    });
    setShowCardForm(false);
  };

  const handleDeleteCard = (id) => {
    if (window.confirm("Are you sure you want to delete this card?")) {
      setCards(cards.filter((card) => card.id !== id));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await transactionAPI.delete(id);
        fetchData();
      } catch (error) {
        console.error("Error deleting transaction:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="transactions">
        <p>Loading...</p>
      </div>
    );
  }

  const displayTransactions =
    filterType === "all"
      ? transactions
      : transactions.filter((t) => t.type === filterType);

  return (
    <div className="transactions">
      <header className="transactions-header">
        <h1>Transactions & Cards</h1>
        <div className="tab-buttons">
          <button
            className={`tab-btn ${activeTab === "transactions" ? "active" : ""}`}
            onClick={() => setActiveTab("transactions")}
          >
            Transactions
          </button>
          <button
            className={`tab-btn ${activeTab === "cards" ? "active" : ""}`}
            onClick={() => setActiveTab("cards")}
          >
            Cards
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 24px" }}>
        {/* TRANSACTIONS TAB */}
        {activeTab === "transactions" && (
          <>
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card income">
                <h3>Income</h3>
                <p>${stats.totalIncome.toFixed(2)}</p>
              </div>
              <div className="stat-card expense">
                <h3>Expenses</h3>
                <p>${stats.totalExpenses.toFixed(2)}</p>
              </div>
              <div className="stat-card balance">
                <h3>Balance</h3>
                <p className={stats.balance < 0 ? "negative" : ""}>
                  ${stats.balance.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Filters and Actions */}
            <div className="button-group">
              <button
                className={`filter-btn ${filterType === "all" ? "active" : ""}`}
                onClick={() => setFilterType("all")}
              >
                All
              </button>
              <button
                className={`filter-btn ${filterType === "expense" ? "active" : ""}`}
                onClick={() => setFilterType("expense")}
              >
                Expenses
              </button>
              <button
                className={`filter-btn ${filterType === "income" ? "active" : ""}`}
                onClick={() => setFilterType("income")}
              >
                Income
              </button>
              <button
                className="add-category"
                onClick={() => setShowAddRow(true)}
              >
                + Add Transaction
              </button>
            </div>

            {/* Transactions Table */}
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Card</th>
                  <th>Method</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Add Row */}
                {showAddRow && (
                  <tr className="add-transaction-row">
                    <td>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) =>
                          setFormData({ ...formData, date: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        required
                      >
                        <option value="">Select Category</option>
                        {categories
                          .filter((cat) => cat.type === formData.type)
                          .map((cat) => (
                            <option key={cat._id} value={cat._id}>
                              {cat.name}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        placeholder="Optional"
                      />
                    </td>
                    <td>
                      <select
                        value={formData.type}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value })
                        }
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData({ ...formData, amount: e.target.value })
                        }
                        placeholder="0.00"
                        required
                      />
                    </td>
                    <td>
                      <select
                        value={formData.card}
                        onChange={(e) =>
                          setFormData({ ...formData, card: e.target.value })
                        }
                      >
                        <option value="">Select Card</option>
                        {cards.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.alias}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        value={formData.paymentMethod}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paymentMethod: e.target.value,
                          })
                        }
                      >
                        <option value="cash">Cash</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="debit_card">Debit Card</option>
                        <option value="bank_transfer">Bank Transfer</option>
                      </select>
                    </td>
                    <td className="action-cells">
                      <button
                        className="save-btn"
                        onClick={handleSubmit}
                        title="Save"
                      >
                        ✓
                      </button>
                      <button
                        className="cancel-btn"
                        onClick={() => setShowAddRow(false)}
                        title="Cancel"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                )}

                {/* Data Rows */}
                {displayTransactions.map((transaction) => (
                  <tr key={transaction._id}>
                    <td>{new Date(transaction.date).toLocaleDateString()}</td>
                    <td>{transaction.category?.name || "Unknown"}</td>
                    <td>{transaction.description || "—"}</td>
                    <td>
                      <span className={`badge ${transaction.type}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td
                      className={
                        transaction.type === "income"
                          ? "income-text"
                          : "expense-text"
                      }
                    >
                      {transaction.type === "income" ? "+" : "-"}$
                      {transaction.amount.toFixed(2)}
                    </td>
                    <td>
                      {transaction.card ? (
                        <span className="card-badge">
                          {cards.find(
                            (c) =>
                              c.id.toString() === transaction.card.toString(),
                          )?.alias || "—"}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>{transaction.paymentMethod?.replace("_", " ")}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(transaction._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {displayTransactions.length === 0 && (
              <div className="empty-state">
                <p>No transactions yet</p>
              </div>
            )}
          </>
        )}

        {/* CARDS TAB */}
        {activeTab === "cards" && (
          <>
            <div className="cards-header">
              <h2>Credit Cards</h2>
              <button
                className="add-category"
                onClick={() => setShowCardForm(true)}
              >
                + Add Card
              </button>
            </div>

            {/* Cards Grid */}
            <div className="cards-grid">
              {cards.map((card) => (
                <div key={card.id} className="card-item">
                  <div className="card-top">
                    <h3>{card.alias}</h3>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteCard(card.id)}
                    >
                      🗑️
                    </button>
                  </div>
                  <div className="card-details">
                    <p className="card-name">{card.name}</p>
                    <p className="card-number">•••• {card.lastFour}</p>
                    {card.dueDate && (
                      <p className="card-due">Due: {card.dueDate}</p>
                    )}
                  </div>
                  <div className="card-balance">
                    <span>Balance</span>
                    <p>${card.balance.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Card Form Modal */}
            {showCardForm && (
              <div className="form-modal">
                <div className="form-container">
                  <h2>Add Credit Card</h2>
                  <form onSubmit={handleCardSubmit}>
                    <div className="form-group">
                      <label>Card Name</label>
                      <input
                        type="text"
                        value={cardFormData.name}
                        onChange={(e) =>
                          setCardFormData({
                            ...cardFormData,
                            name: e.target.value,
                          })
                        }
                        placeholder="e.g., Chase Sapphire"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Alias</label>
                      <input
                        type="text"
                        value={cardFormData.alias}
                        onChange={(e) =>
                          setCardFormData({
                            ...cardFormData,
                            alias: e.target.value,
                          })
                        }
                        placeholder="e.g., Primary, Travel"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Last 4 Digits</label>
                      <input
                        type="text"
                        value={cardFormData.lastFour}
                        onChange={(e) =>
                          setCardFormData({
                            ...cardFormData,
                            lastFour: e.target.value,
                          })
                        }
                        placeholder="e.g., 4242"
                        maxLength="4"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Due Date (Optional)</label>
                      <input
                        type="text"
                        value={cardFormData.dueDate}
                        onChange={(e) =>
                          setCardFormData({
                            ...cardFormData,
                            dueDate: e.target.value,
                          })
                        }
                        placeholder="e.g., 20th of each month"
                      />
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="btn-primary">
                        Add Card
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setShowCardForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Transactions;
