const STORAGE_KEY = "expense-tracker-expenses";

//Dates are stored as the day the user picked, so they stay that day in every time zone
const toDay = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};
const toDate = (day) => new Date(`${day}T00:00`);

const isStoredExpense = (expense) =>
  typeof expense?.id === "string" &&
  typeof expense.title === "string" &&
  Number.isFinite(expense.amount) &&
  !Number.isNaN(toDate(expense.date).getTime());

//The stored expenses that can be read, or the fallback when there are none
export const loadExpenses = (fallback) => {
  try {
    const expenses = JSON.parse(localStorage.getItem(STORAGE_KEY))
      .filter(isStoredExpense)
      .map((expense) => ({ ...expense, date: toDate(expense.date) }));
    return expenses.length > 0 ? expenses : fallback;
  } catch {
    return fallback;
  }
};

export const saveExpenses = (expenses) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        expenses.map((expense) => ({ ...expense, date: toDay(expense.date) }))
      )
    );
  } catch {
    //Storage is full or blocked: the expenses stay on the page until a reload
  }
};
