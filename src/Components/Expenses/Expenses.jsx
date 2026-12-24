import React, { useState } from "react";
import "./Expenses.css";
import ExpenseItem from "./ExpenseItem";
import ExpensesFilter from "./ExpensesFilter";
import Card from "../UI/Card";
import ExpensesList from "./ExpensesList";
import ExpensesChart from "./ExpensesChart";

const Expenses = (props) => {
  const expenseYears = props.items.map((expense) => expense.date.getFullYear());
  const newestExpenseYear = Math.max(...expenseYears);
  const lastYear = Math.max(newestExpenseYear, new Date().getFullYear());
  const firstYear = Math.min(...expenseYears);
  //Every year from the newest to the oldest, as options for the filter
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) =>
    (lastYear - i).toString()
  );

  //Until the user picks a year, show the newest year that has expenses
  const [selectedYear, setSelectedYear] = useState(null);
  const filteredYear = selectedYear ?? newestExpenseYear.toString();
  const filterChangeHandler = (year) => {
    setSelectedYear(year);
  };
  //Render out items based on filtered year
  const filteredExpenses = props.items.filter((expense) => {
    return expense.date.getFullYear().toString() === filteredYear;
  });
  const total = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  return (
    <Card className="expenses">
      <ExpensesFilter
        years={years}
        selected={filteredYear}
        onChangeFilter={filterChangeHandler}
      />
      <p className="expenses__total">
        {/* Rounded: 0.1 + 0.2 is 0.30000000000000004 */}
        {`Total for ${filteredYear}: ${Number(total.toFixed(2))} AED`}
      </p>
      <ExpensesChart expenses={filteredExpenses} />
      <ExpensesList items={filteredExpenses} />
    </Card>
  );
};

export default Expenses;
