const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getMonthly, getCategories } = require("../controllers/analyticsController");

const router = express.Router();
router.use(protect);
router.get("/monthly", getMonthly);
router.get("/categories", getCategories);

module.exports = router;
