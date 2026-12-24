import { afterEach, expect, test, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import App from "./App";

const EXPENSES_KEY = "expense-tracker-expenses";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllEnvs();
});

const addExpense = ({ title, amount, date }) => {
  fireEvent.click(screen.getByRole("button", { name: "Add New Expense" }));
  fireEvent.change(screen.getByLabelText("Title"), {
    target: { value: title },
  });
  fireEvent.change(screen.getByLabelText("Amount"), {
    target: { value: amount },
  });
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: date } });
  fireEvent.click(screen.getByRole("button", { name: "Add Expense" }));
};

const pickYear = (year) =>
  fireEvent.change(screen.getByLabelText("Filter by year"), {
    target: { value: year },
  });

const shownTitles = () =>
  screen
    .queryAllByRole("listitem")
    .map((item) => within(item).getByRole("heading").textContent);

test("adds an expense and shows it in its year", () => {
  render(<App />);
  addExpense({ title: "Lunch", amount: "50.25", date: "2022-06-15" });

  expect(shownTitles()).toEqual(["Lunch"]);
  expect(screen.getByText("50.25 AED")).toBeTruthy();
  expect(screen.queryByLabelText("Title")).toBeNull();
});

test("shows only the expenses of the picked year", () => {
  render(<App />);
  expect(shownTitles()).toEqual(["GTX 3090", "Standing Desk"]);

  pickYear("2019");
  expect(shownTitles()).toEqual(["Car Insurance"]);
});

test("keeps the entered day west of London", () => {
  vi.stubEnv("TZ", "America/New_York");
  expect(new Date(2022, 0, 1).getTimezoneOffset()).toBe(300);

  render(<App />);
  addExpense({ title: "New Year", amount: "5", date: "2022-01-01" });

  expect(shownTitles()).toEqual(["New Year"]);
  const item = within(screen.getByRole("listitem"));
  expect(item.getByText("January")).toBeTruthy();
  expect(item.getByText("01")).toBeTruthy();
});

test.each([
  ["title", { title: "", amount: "5", date: "2022-06-15" }],
  ["title of only spaces", { title: "  ", amount: "5", date: "2022-06-15" }],
  ["amount", { title: "Lunch", amount: "", date: "2022-06-15" }],
  ["date", { title: "Lunch", amount: "5", date: "" }],
])("does not save an expense with an empty %s", (_, expense) => {
  render(<App />);
  addExpense(expense);

  expect(screen.getByRole("button", { name: "Add Expense" })).toBeTruthy();
  expect(shownTitles()).toEqual(["GTX 3090", "Standing Desk"]);
});

test("keeps the expenses after a reload, on the same day in another time zone", () => {
  vi.stubEnv("TZ", "Asia/Dubai");
  const page = render(<App />);
  addExpense({ title: "New Year", amount: "5", date: "2022-01-01" });
  page.unmount();

  vi.stubEnv("TZ", "America/New_York");
  render(<App />);
  expect(shownTitles()).toEqual(["New Year"]);
  expect(screen.getByText("01")).toBeTruthy();
  pickYear("2021");
  expect(shownTitles()).toEqual(["GTX 3090", "Standing Desk"]);
});

test.each(["{oops", "null", "42", "[]", '[null, {"id": "a"}]'])(
  "shows the example expenses when the stored data is %s",
  (stored) => {
    localStorage.setItem(EXPENSES_KEY, stored);
    render(<App />);
    expect(shownTitles()).toEqual(["GTX 3090", "Standing Desk"]);
  }
);

test("skips a broken stored expense and keeps the good ones", () => {
  const good = { id: "a", title: "Good", amount: 5, date: "2022-06-15" };
  localStorage.setItem(
    EXPENSES_KEY,
    JSON.stringify([
      { ...good, id: "b", date: "soon" },
      { ...good, id: "c", amount: "5" },
      good,
    ])
  );
  render(<App />);
  expect(shownTitles()).toEqual(["Good"]);
});

test("keeps an expense that another tab added", () => {
  render(<App />);
  const otherTab = [
    { id: "a", title: "Other tab", amount: 5, date: "2022-06-15" },
  ];
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(otherTab));
  addExpense({ title: "This tab", amount: "5", date: "2022-06-16" });
  expect(shownTitles()).toEqual(["This tab", "Other tab"]);
});

test("says in which year an expense was added when another year is shown", () => {
  render(<App />);
  pickYear("2020");
  addExpense({ title: "Lunch", amount: "5", date: "2019-06-15" });

  expect(shownTitles()).toEqual(["PS7"]);
  expect(screen.getByRole("status").textContent).toBe(
    "Lunch was added to 2019."
  );
});

test("shows the total of the year shown", () => {
  render(<App />);
  expect(screen.getByText("Total for 2021: 5092 AED")).toBeTruthy();

  addExpense({ title: "Pen", amount: "0.1", date: "2022-06-15" });
  addExpense({ title: "Ink", amount: "0.2", date: "2022-06-15" });
  expect(screen.getByText("Total for 2022: 0.3 AED")).toBeTruthy();
});
