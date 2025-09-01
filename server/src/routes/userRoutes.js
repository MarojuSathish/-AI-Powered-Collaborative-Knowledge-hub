const express = require("express");
const { getAllUsers } = require("../controllers/userController");
const { authMiddleware, requireRole } = require("../middleware/auth");

const router = express.Router();


router.get("/", authMiddleware, requireRole("admin"), getAllUsers);

module.exports = router;
