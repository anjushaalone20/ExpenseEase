const EXPENSE_CATEGORIES = [
  "Food",
  "Shopping",
  "Transportation",
  "Education",
  "Healthcare",
  "Entertainment",
  "Rent",
  "Bills",
  "Travel",
  "Other",
];

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investments", "Gift", "Other"];

const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

const PAYMENT_METHODS = [
  "Cash",
  "Credit Card",
  "Debit Card",
  "UPI",
  "Net Banking",
  "Other",
];

module.exports = {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  ALL_CATEGORIES,
  PAYMENT_METHODS,
};
