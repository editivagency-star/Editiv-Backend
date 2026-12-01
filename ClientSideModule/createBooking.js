const jwt = require("jsonwebtoken");
const Booking = require("../models/Booking");
const sendEmail = require("../config/sendEmail");
const { escapeHtml, isNonEmptyString, getFrontendUrl } = require("../utils/security");

module.exports = async (req, res) => {
  try {
    const { name, email, phone, message, datetime, verificationToken } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(phone)) {
      return res.status(400).json({ message: "Name, email and phone are required." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (!isNonEmptyString(verificationToken)) {
      return res.status(401).json({
        message: "Email verification required or expired. Please verify your email.",
      });
    }

    try {
      const decoded = jwt.verify(verificationToken, process.env.JWT_SECRET);
      if (decoded.purpose !== "email_verified" || decoded.email !== cleanEmail) {
        return res.status(401).json({
          message: "Email verification required or expired. Please verify your email.",
        });
      }
    } catch {
      return res.status(401).json({
        message: "Email verification required or expired. Please verify your email.",
      });
    }

    // Save to DB
    await Booking.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      datetime: datetime || null,
      message: cleanMessage,
    });

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safePhone = escapeHtml(cleanPhone);
    const safeMessage = escapeHtml(cleanMessage);
    const frontendUrl = getFrontendUrl();

    // ── Email to ADMIN ──────────────────────────────────────────────
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: "New Contact Form Submission — Editiv Agency",
      html: `
        <div style="font-family:sans-serif;background:#0a0a0a;color:#fff;padding:40px;border-radius:12px;max-width:600px;margin:0 auto">
          <div style="text-align:center;margin-bottom:30px">
            <h1 style="color:#00ff9c;font-size:28px;margin:0">Editiv</h1>
            <p style="color:#888;font-size:13px;margin:4px 0 0">New Contact Form Submission</p>
          </div>
          <div style="background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:28px">
            <table style="width:100%;border-collapse:collapse">
              <tr>
                <td style="padding:10px 0;color:#888;font-size:13px;width:120px">Name</td>
                <td style="padding:10px 0;color:#fff;font-weight:600">${safeName}</td>
              </tr>
              <tr style="border-top:1px solid #1e1e1e">
                <td style="padding:10px 0;color:#888;font-size:13px">Email</td>
                <td style="padding:10px 0;color:#00ff9c">${safeEmail}</td>
              </tr>
              <tr style="border-top:1px solid #1e1e1e">
                <td style="padding:10px 0;color:#888;font-size:13px">Phone</td>
                <td style="padding:10px 0;color:#fff">${safePhone}</td>
              </tr>
              ${safeMessage ? `
              <tr style="border-top:1px solid #1e1e1e">
                <td style="padding:10px 0;color:#888;font-size:13px;vertical-align:top">Message</td>
                <td style="padding:10px 0;color:#ccc;line-height:1.6">${safeMessage}</td>
              </tr>` : ""}
            </table>
          </div>
          <p style="color:#555;font-size:12px;text-align:center;margin-top:24px">
            Submitted on ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
          </p>
        </div>
      `,
    });

    // ── Confirmation email to USER ──────────────────────────────────
    await sendEmail({
      to: cleanEmail,
      subject: "We got your message — Editiv Agency",
      html: `
        <div style="font-family:sans-serif;background:#0a0a0a;color:#fff;padding:40px;border-radius:12px;max-width:600px;margin:0 auto">
          <div style="text-align:center;margin-bottom:30px">
            <h1 style="color:#00ff9c;font-size:28px;margin:0">Editiv</h1>
            <p style="color:#888;font-size:13px;margin:4px 0 0">Performance + Creative Studio</p>
          </div>

          <h2 style="color:#fff;font-size:22px;margin:0 0 12px">Hey ${safeName}, we received your message!</h2>
          <p style="color:#bbb;line-height:1.7;margin:0 0 24px">
            Thanks for reaching out to Editiv Agency. We'll review your details and get back to you
            within <strong style="color:#00ff9c">24 hours</strong>. In the meantime, feel free to
            check out our work below.
          </p>

          <div style="background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:20px;margin-bottom:28px">
            <p style="color:#555;font-size:12px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px">Your submission</p>
            <p style="margin:4px 0;color:#ccc"><span style="color:#888">Name: </span>${safeName}</p>
            <p style="margin:4px 0;color:#ccc"><span style="color:#888">Email: </span>${safeEmail}</p>
            <p style="margin:4px 0;color:#ccc"><span style="color:#888">Phone: </span>${safePhone}</p>
            ${safeMessage ? `<p style="margin:8px 0 0;color:#ccc"><span style="color:#888">Message: </span>${safeMessage}</p>` : ""}
          </div>

          <div style="text-align:center;margin-bottom:28px">
            <a href="${escapeHtml(frontendUrl)}" style="display:inline-block;background:#00ff9c;color:#000;font-weight:700;padding:14px 36px;border-radius:40px;text-decoration:none;font-size:15px">
              View Our Portfolio →
            </a>
          </div>

          <p style="color:#444;font-size:12px;text-align:center;border-top:1px solid #1a1a1a;padding-top:20px;margin:0">
            © ${new Date().getFullYear()} Editiv Agency. All Rights Reserved.
          </p>
        </div>
      `,
    });

    res.json({ message: "Form submitted successfully! Check your email for confirmation." });
  } catch (err) {
    console.error("createBooking error:", err);
    res.status(500).json({ error: err.message });
  }
};
