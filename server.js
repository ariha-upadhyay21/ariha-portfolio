require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// Serve the frontend (everything in /public) as static files
// ---------------------------------------------------------------------------
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "10kb" }));

// limit contact form abuse: 5 submissions per 15 minutes per IP
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "Too many messages sent. Please try again later." }
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContactPayload(body) {
  const errors = [];
  const { name, email, subject, message, company } = body;

  if (company) errors.push("Spam detected."); // honeypot field should be empty
  if (!name || typeof name !== "string" || !name.trim()) errors.push("Name is required.");
  if (!email || !EMAIL_RE.test(email)) errors.push("A valid email is required.");
  if (!subject || typeof subject !== "string" || !subject.trim()) errors.push("Subject is required.");
  if (!message || typeof message !== "string" || message.trim().length < 10) {
    errors.push("Message must be at least 10 characters.");
  }
  return errors;
}

function escapeHtml(str = "") {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Local JSON backup of every submission, in case email delivery fails.
const submissionsFile = path.join(__dirname, "submissions.json");
function saveSubmissionLocally(entry) {
  let existing = [];
  try {
    if (fs.existsSync(submissionsFile)) {
      existing = JSON.parse(fs.readFileSync(submissionsFile, "utf-8"));
    }
  } catch {
    existing = [];
  }
  existing.push(entry);
  fs.writeFileSync(submissionsFile, JSON.stringify(existing, null, 2));
}

// ---------------------------------------------------------------------------
// Mailer
// ---------------------------------------------------------------------------
let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
} else {
  console.warn(
    "⚠️  SMTP credentials not set — emails will not be sent. " +
    "Submissions will still be saved to submissions.json. See README.md."
  );
}

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mailerConfigured: Boolean(transporter) });
});

app.post("/api/contact", contactLimiter, async (req, res) => {
  const errors = validateContactPayload(req.body);
  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors });
  }

  const { name, email, subject, message } = req.body;
  const entry = {
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString(),
    ip: req.ip
  };

  try {
    saveSubmissionLocally(entry);
  } catch (err) {
    console.error("Failed to save submission locally:", err);
  }

  if (!transporter) {
    return res.status(200).json({
      message: "Message received (email delivery not configured on the server)."
    });
  }

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact Form" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_RECEIVER || process.env.SMTP_USER,
      replyTo: entry.email,
      subject: `[Portfolio] ${entry.subject}`,
      text: `From: ${entry.name} <${entry.email}>\n\n${entry.message}`,
      html: `
        <div style="font-family: sans-serif; line-height:1.6;">
          <p><strong>From:</strong> ${escapeHtml(entry.name)} (${escapeHtml(entry.email)})</p>
          <p><strong>Subject:</strong> ${escapeHtml(entry.subject)}</p>
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(entry.message).replace(/\n/g, "<br>")}</p>
        </div>
      `
    });

    res.status(200).json({ message: "Message sent successfully." });
  } catch (err) {
    console.error("Email send failed:", err.message);
    res.status(200).json({
      message: "Message received, but the notification email could not be sent right now."
    });
  }
});

app.use("/api", (req, res) => res.status(404).json({ message: "Not found." }));

// Any non-API route falls back to index.html (keeps things simple for a
// single-page portfolio and direct links/refreshes on any anchor).
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Portfolio site + API running on http://localhost:${PORT}`);
});
