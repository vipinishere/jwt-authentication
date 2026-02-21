require("dotenv").config();
const db = require("./src/config/db");
const app = require("./src/app");

db();

app.listen(process.env.PORT, () => {
  console.log(`server is running on port ${process.env.PORT}`);
});
