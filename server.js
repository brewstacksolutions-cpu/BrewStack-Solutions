const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files (html, css, js, images)
app.use(express.static(path.join(__dirname)));

// Helper to sanitize HTML input
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[m];
  });
}

// Nodemailer Gmail Transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Contact API Route
app.post('/api/contact', async (req, res) => {
  const { name, email, message, phone } = req.body;

  const trimmedName = name ? name.trim() : '';
  const trimmedEmail = email ? email.trim() : '';
  const trimmedMessage = message ? message.trim() : '';
  const trimmedPhone = phone ? phone.trim() : '';

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    await transporter.sendMail({
      from: `"Brewstack Contact Form" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: trimmedEmail,
      subject: `New Requirement - Brewstack Lead Connect from ${trimmedName}`,
      text: [
        trimmedMessage,
        '',
        '---',
        trimmedName,
        trimmedEmail,
        trimmedPhone ? `Phone: ${trimmedPhone}` : null,
      ].filter(Boolean).join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; padding: 24px; border-radius: 8px; background-color: #ffffff;">
          <h2 style="color: #8b5cf6; margin-top: 0;">New Project Lead Connect</h2>
          <p style="font-size: 16px; white-space: pre-line;">${escapeHtml(trimmedMessage)}</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="font-size: 14px; color: #475569;">
            <strong style="color: #0f172a; font-size: 15px;">${escapeHtml(trimmedName)}</strong><br>
            <a href="mailto:${escapeHtml(trimmedEmail)}" style="color: #0ea5e9; text-decoration: none;">${escapeHtml(trimmedEmail)}</a>
            ${trimmedPhone ? `<br><span>Phone: ${escapeHtml(trimmedPhone)}</span>` : ''}
          </p>
        </div>
      `,
    });

    return res.status(200).json({ success: true, message: 'Message sent successfully.' });
  } catch (err) {
    console.error('Email send error:', err);
    return res.status(500).json({ error: 'Failed to send message. Please try again later.' });
  }
});

// Health & Default Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => {
  console.log(`Contact form server running on http://localhost:${PORT}`);
});