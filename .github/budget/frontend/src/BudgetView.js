import React from "react";

const BudgetView = () => {
  return (
    <div>
      <h1>Budget</h1>
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th>Expected Cost</th>
            <th>Actual Cost</th>
          </tr>
        </thead>
        <tbody>{/* Rows will be dynamically added here */}</tbody>
      </table>
      <button>Add Category</button>
    </div>
  );
};

export default BudgetView;
