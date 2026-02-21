require("dotenv").config();
const mongoose = require("mongoose");

const conn = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("database connection established");
  } catch (error) {
    console.log("database connection failed");
    process.exit(1);
  }
};

module.exports = conn;
