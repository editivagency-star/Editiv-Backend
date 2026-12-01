const Client = require("../models/Client");
const bcrypt = require("bcrypt");
const { isNonEmptyString } = require("../utils/security");

module.exports = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, companyName, isActive, newPassword, password } = req.body;

    const client = await Client.findById(id);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    if (name !== undefined && isNonEmptyString(name)) client.name = name.trim();
    if (phone !== undefined && typeof phone === "string") client.phone = phone.trim();
    if (companyName !== undefined && typeof companyName === "string") client.companyName = companyName.trim();
    if (isActive !== undefined) client.isActive = Boolean(isActive);

    const passwordToSet = newPassword || password;
    if (isNonEmptyString(passwordToSet)) {
      client.password = await bcrypt.hash(passwordToSet, 10);
    }

    await client.save();

    const clientResponse = client.toObject();
    delete clientResponse.password;

    res.json({ message: "Client updated successfully", client: clientResponse });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
