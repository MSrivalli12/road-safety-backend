const db = require("../db");

// Register user
const registerUser = (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const checkSql = "SELECT * FROM users WHERE email = ?";

    db.query(checkSql, [email], (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error",
          error: err.sqlMessage
        });
      }

      if (results.length > 0) {
        return res.status(409).json({
          success: false,
          message: "User already exists"
        });
      }

      const insertSql = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";

      db.query(insertSql, [username, email, password], (err) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: "Failed to create account",
            error: err.sqlMessage
          });
        }

        return res.status(201).json({
          success: true,
          message: "Account created successfully"
        });
      });
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Login user
const loginUser = (req, res) => {
  try {
    const { userInput, password } = req.body;

    if (!userInput || !password) {
      return res.status(400).json({
        success: false,
        message: "Username/Email and password are required"
      });
    }

    const sql = `
      SELECT * FROM users
      WHERE email = ? OR username = ?
      LIMIT 1
    `;

    db.query(sql, [userInput, userInput], (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error",
          error: err.sqlMessage
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User does not exist"
        });
      }

      const user = results[0];

      if (user.password !== password) {
        return res.status(401).json({
          success: false,
          message: "Invalid password"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          username: user.username,
          email: user.email
        }
      });
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Forgot password check
const forgotPassword = (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const sql = "SELECT * FROM users WHERE email = ? LIMIT 1";

    db.query(sql, [email], (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error",
          error: err.sqlMessage
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Email does not exist"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Reset link sent successfully",
        email: email
      });
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Reset password
const resetPassword = (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required"
      });
    }

    const checkSql = "SELECT * FROM users WHERE email = ? LIMIT 1";

    db.query(checkSql, [email], (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error",
          error: err.sqlMessage
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      const updateSql = "UPDATE users SET password = ? WHERE email = ?";

      db.query(updateSql, [newPassword, email], (updateErr) => {
        if (updateErr) {
          return res.status(500).json({
            success: false,
            message: "Failed to reset password",
            error: updateErr.sqlMessage
          });
        }

        return res.status(200).json({
          success: true,
          message: "Password updated successfully"
        });
      });
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword
};