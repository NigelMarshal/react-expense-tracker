import React, { useState } from "react";
import Expenses from "./Components/Expenses/Expenses";
import NewExpense from "./Components/NewExpense/NewExpense";
import { loadExpenses, saveExpenses } from "./expensesStorage";

const DUMMY_EXPENSES = [
  {
    id: "e1",
    title: "GTX 3090",
    amount: 4690,
    date: new Date(2021, 1, 2),
  },
  {
    id: "e2",
    title: "PS7",
    amount: 999.99,
    date: new Date(2020, 2, 14),
  },
  {
    id: "e3",
    title: "Car Insurance",
    amount: 300.49,
    date: new Date(2019, 3, 2),
  },
  {
    id: "e4",
    title: "Standing Desk",
    amount: 402,
    date: new Date(2021, 4, 20),
  },
];

const App = () => {
  const [expenses, setExpenses] = useState(() => loadExpenses(DUMMY_EXPENSES));
  const addExpenseHandler = (expense) => {
    //Read the stored list again: another tab may have added to it
    const nextExpenses = [expense, ...loadExpenses(expenses)];
    setExpenses(nextExpenses);
    saveExpenses(nextExpenses);
  };
  return (
    <div>
      <NewExpense onAddExpense={addExpenseHandler} />
      <Expenses items={expenses} />
    </div>
  );
};

export default App;
