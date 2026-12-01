const Admin = require("../models/Admin");

module.exports = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.json({ admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
