const Admin = require("../models/Admin");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { isNonEmptyString } = require("../utils/security");

module.exports = async (req, res) => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      const token = req.header("Authorization")?.split(" ")[1];
      if (!token) {
        return res.status(403).json({ message: "Admin authorization required" });
      }
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== "admin") {
          return res.status(403).json({ message: "Admin authorization required" });
        }
      } catch {
        return res.status(403).json({ message: "Admin authorization required" });
      }
    }

    const { name, email, password } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
      return res.status(400).json({ message: "All fields required" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const exists = await Admin.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashed,
    });

    res.status(201).json({
      message: "Admin created",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
