const mysql = require("mysql2");
const fs = require("fs");

const db = mysql.createConnection({
  host: "mysql-254760df-srivalli4545-4929.c.aivencloud.com",
  port: 17885,
  user: "avnadmin",
  password: process.env.DB_PASSWORD,
  database: "defaultdb",
  ssl: {
    ca: fs.readFileSync("./ca.pem")
  }
});

db.connect((err) => {
  if (err) {
    console.error("Aiven MySQL connection error:", err);
  } else {
    console.log("Connected to Aiven MySQL");
  }
});

module.exports = db;