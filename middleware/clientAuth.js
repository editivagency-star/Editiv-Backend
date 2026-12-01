const jwt = require("jsonwebtoken");
const Client = require("../models/Client");

module.exports = async (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token, access denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "client") {
      return res.status(403).json({ message: "Access denied: clients only" });
    }

    const active = await Client.exists({ _id: decoded.id, isActive: true });
    if (!active) {
      return res.status(403).json({ message: "Your account is inactive or no longer exists." });
    }

    req.client = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};
