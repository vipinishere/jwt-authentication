const express = require("express");
const {
  register,
  login,
  refreshToken,
} = require("./../controllers/auth.controller");
const path = require("path");
const authUser = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);
router.post("/refresh-token", refreshToken);

router.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

router.get("/profile", authUser, (req, res) => {
  res.json({ userId: req.userId });
});

module.exports = router;
