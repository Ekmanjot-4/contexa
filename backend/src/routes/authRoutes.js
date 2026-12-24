const express = require("express");
const { registerUser,loginUser } = require("../controllers/authController");

const router = express.Router();
// when sm1 sends a post request to /register run RegisterUser
router.post("/register", registerUser);
router.post("/login",loginUser);

module.exports = router;