const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { genAccessToken, genRefeshToken } = require("./../utils/token");

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    // console.log(username);

    // check values empty or not
    if (!email || !username || !password) {
      return res.status(403).json({
        message: "email, username or password is missing",
      });
    }
    // check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "user already exists",
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json("user registered successfully");
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    // check user exist or not

    if (!user) {
      return res.status(400).json({ message: "invalid email or password" });
    }

    // match password
    const isMatched = await bcrypt.compare(password, user.password);

    if (!isMatched) {
      return res.status(400).json({ message: "invalid email or password" });
    }

    // now we have to generate access token and refreshtoken
    const accessToken = genAccessToken(user._id);
    const refreshToken = genRefeshToken(user._id);

    // hash the refreshtoken
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    user.refreshToken = hashedRefreshToken;
    await user.save();

    // send and set refresh token and access token
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ accessToken });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return res.status(400).json({ message: "refresh is missing" });
    }

    // decode
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    // fetch user
    const user = await User.findById(decoded.userId);

    // user and refresh token is exist
    if (!user || !user.refreshToken) {
      return res.status(403).json({ message: "invalid refreshtoken" });
    }

    // match and validate
    const isValid = await bcrypt.compare(refreshToken, user.refreshToken);

    if (!isValid) {
      return res.status(403).json({ message: "Invalid refreshtoken" });
    }

    // generate new access token and refresh token
    const newAccessToken = genAccessToken(user._id);
    const newRefreshToken = genRefeshToken(user._id);

    // hash
    const hashedRefreshToken = await bcrypt.hash(newRefreshToken, 10);

    // save
    user.refreshToken = hashedRefreshToken;
    await user.save();

    // send via cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ accessToken: newAccessToken });
  } catch (error) {
    return res.status(500).json({ message: "invalid or expired token" });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
};
