const express = require("express");
const router = express.Router();
const userController = require("../controllers/userControllers");
const { verify } = require("../auth");

// Public authentication routes
router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);

// Protected user profile and account management routes
router.get("/details", verify, userController.getProfile);
router.patch("/update-password", verify, userController.updatePassword);

module.exports = router;
