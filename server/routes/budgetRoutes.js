const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/authMiddleware");
const c = require("../controllers/budgetController");
const { EXPENSE_CATEGORIES } = require("../utils/constants");

const router = express.Router();
router.use(protect);

const common = (optional = false) => [
  optional
    ? body("totalBudget").optional().isFloat({ min: 0 }).withMessage("Total budget must be 0 or more").toFloat()
    : body("totalBudget").isFloat({ min: 0 }).withMessage("Total budget must be 0 or more").toFloat(),
  body("categoryBudgets").optional().isArray().withMessage("categoryBudgets must be an array"),
  body("categoryBudgets.*.category").optional().isIn(EXPENSE_CATEGORIES).withMessage("Invalid budget category"),
  body("categoryBudgets.*.limit").optional().isFloat({ min: 0 }).withMessage("Category limit must be 0 or more").toFloat(),
];

router
  .route("/")
  .post(
    [
      body("month").isInt({ min: 1, max: 12 }).withMessage("Month must be 1-12").toInt(),
      body("year").isInt({ min: 2000, max: 2100 }).withMessage("Year must be valid").toInt(),
      ...common(false),
    ],
    validate,
    c.createBudget
  )
  .get(c.getBudgets);

router
  .route("/:id")
  .put(common(true), validate, c.updateBudget)
  .delete(c.deleteBudget);

module.exports = router;
