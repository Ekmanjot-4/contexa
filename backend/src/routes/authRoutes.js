const express = require("express");
const { registerUser,loginUser ,verifyEmail , forgotPassword, resetPassword} = require("../controllers/authController");

const router = express.Router();
// when sm1 sends a post request to /register run RegisterUser
router.post("/register", registerUser);
router.post("/login",loginUser);
router.get("/verify-email", verifyEmail);
// no protect mw in 2 below cus user is not logged in while resetting pw
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
module.exports = router;