const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/authMiddleware");
const c = require("../controllers/transactionController");
const {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} = require("../utils/constants");

const router = express.Router();
router.use(protect); // every transaction route requires login

const rules = (isUpdate) => {
  const opt = (chain) => (isUpdate ? chain.optional() : chain);
  return [
    opt(body("title")).trim().notEmpty().withMessage("Title is required").isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters"),
    opt(body("amount")).isFloat({ gt: 0 }).withMessage("Amount must be a number greater than 0").toFloat(),
    opt(body("type")).isIn(["income", "expense"]).withMessage("Type must be income or expense"),
    opt(body("category")).notEmpty().withMessage("Category is required"),
    opt(body("date")).isISO8601().withMessage("Please provide a valid date"),
    body("paymentMethod").optional().isIn(PAYMENT_METHODS).withMessage("Invalid payment method"),
    body("description").optional().isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),
    // category must match the type
    body("category").optional().custom((value, { req }) => {
      const type = req.body.type;
      if (type === "expense" && !EXPENSE_CATEGORIES.includes(value)) {
        throw new Error("Invalid expense category");
      }
      if (type === "income" && !INCOME_CATEGORIES.includes(value)) {
        throw new Error("Invalid income category");
      }
      return true;
    }),
  ];
};

router.route("/").post(rules(false), validate, c.createTransaction).get(c.getTransactions);
router
  .route("/:id")
  .get(c.getTransaction)
  .put(rules(true), validate, c.updateTransaction)
  .delete(c.deleteTransaction);

module.exports = router;
