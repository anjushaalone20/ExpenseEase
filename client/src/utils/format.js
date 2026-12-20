export const EXPENSE_CATEGORIES = [
  "Food", "Shopping", "Transportation", "Education", "Healthcare",
  "Entertainment", "Rent", "Bills", "Travel", "Other",
];
export const INCOME_CATEGORIES = ["Salary", "Freelance", "Investments", "Gift", "Other"];
export const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];
export const PAYMENT_METHODS = ["Cash", "Credit Card", "Debit Card", "UPI", "Net Banking", "Other"];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
export const formatCurrency = (n) => currency.format(n || 0);

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// yyyy-mm-dd for <input type="date">
export const toInputDate = (d = new Date()) => {
  const date = new Date(d);
  const off = date.getTimezoneOffset();
  return new Date(date.getTime() - off * 60000).toISOString().slice(0, 10);
};
