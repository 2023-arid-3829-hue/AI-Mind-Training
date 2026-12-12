const express = require("express");
const { register, login, guest } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post('/guest', guest);

module.exports = router;
