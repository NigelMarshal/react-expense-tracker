import React, { useState } from "react";
import ExpenseForm from "./ExpenseForm";
import "./NewExpense.css";

const NewExpense = (props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  const saveExpenseDataHandler = (enteredExpenseData) => {
    const expenseData = {
      ...enteredExpenseData,
      id: Math.random().toString(),
    };
    props.onAddExpense(expenseData);
    setLastAdded(expenseData);
    setIsEditing(false);
  };
  const startEditingHandler = () => {
    setLastAdded(null);
    setIsEditing(true);
  };

  const stopEditingHandler = () => {
    setIsEditing(false);
  };
  return (
    <div className="new-expense">
      {!isEditing && (
        <button onClick={startEditingHandler}>Add New Expense</button>
      )}
      {isEditing && (
        <ExpenseForm
          onSaveExpenseData={saveExpenseDataHandler}
          onCancel={stopEditingHandler}
        />
      )}
      {/* The filter may show another year: say where the expense went */}
      <p className="new-expense__status" role="status">
        {lastAdded &&
          `${lastAdded.title} was added to ${lastAdded.date.getFullYear()}.`}
      </p>
    </div>
  );
};

export default NewExpense;
