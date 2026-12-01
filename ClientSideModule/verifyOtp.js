const jwt = require("jsonwebtoken");
const Otp = require("../models/Otp");
const { isNonEmptyString } = require("../utils/security");

module.exports = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!isNonEmptyString(email) || otp === undefined || otp === null || !String(otp).trim()) {
      return res.status(400).json({ message: "Email and OTP are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    // Look up OTP record
    const otpRecord = await Otp.findOne({ email: cleanEmail });

    if (!otpRecord) {
      return res.status(400).json({
        message: "Verification code expired or not found. Please request a new OTP.",
      });
    }

    if ((otpRecord.attempts || 0) >= 5) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(429).json({
        message: "Too many failed attempts. Please request a new code.",
      });
    }

    if (otpRecord.otp !== cleanOtp) {
      otpRecord.attempts = (otpRecord.attempts || 0) + 1;
      await otpRecord.save();
      return res.status(400).json({
        message: "Invalid verification code. Please check and try again.",
      });
    }

    // OTP matched! Remove record from DB and issue short-lived verification token
    await Otp.deleteOne({ _id: otpRecord._id });

    const verificationToken = jwt.sign(
      { email: cleanEmail, purpose: "email_verified" },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    return res.status(200).json({
      success: true,
      message: "Email address verified successfully!",
      verificationToken,
    });
  } catch (err) {
    console.error("verifyOtp error:", err);
    return res.status(500).json({
      message: err.message || "Failed to verify OTP. Please try again.",
    });
  }
};
