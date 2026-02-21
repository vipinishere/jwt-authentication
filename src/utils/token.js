const jwt = require("jsonwebtoken");

const genAccessToken = (userId) => {
  const token = jwt.sign({ userId }, process.env.ACCESS_SECRET, {
    expiresIn: "1m",
  });
  return token;
};

const genRefeshToken = (userId) => {
  const token = jwt.sign({ userId }, process.env.REFRESH_SECRET, {
    expiresIn: "7d",
  });
  return token;
};

module.exports = {
  genAccessToken,
  genRefeshToken,
};
