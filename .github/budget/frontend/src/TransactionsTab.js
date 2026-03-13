import React from "react";

const TransactionsTab = () => {
  return (
    <div>
      <h1>Transactions</h1>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>{/* Transactions will be dynamically added here */}</tbody>
      </table>
      <button>Manual Update</button>
    </div>
  );
};

export default TransactionsTab;
