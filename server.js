require('dotenv').config();

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// HEALTH CHECK / ROOT ROUTE
// ===============================
app.get('/', (req, res) => {
    res.status(200).send('BrewStack Solutions API is running 🚀');
});

app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is healthy'
    });
});

// ===============================
// GMAIL TRANSPORTER
// ===============================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ===============================
// CONTACT FORM
// ===============================
app.post('/api/contact', async (req, res) => {
    console.log('Received Body:', req.body);

    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            error: 'Name, email, and message are required.'
        });
    }

    const mailOptions = {
        from: `"BrewStack Leads" <${process.env.EMAIL_USER}>`,
        replyTo: email,
        to: process.env.EMAIL_USER,
        subject: `New Lead: ${name}`,
        html: `
            <h3>New Contact Form Submission</h3>

            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
            <p><strong>Message:</strong> ${message}</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);

        return res.status(200).json({
            success: true,
            message: 'Message sent!'
        });

    } catch (error) {
        console.error('Nodemailer Error:', error);

        return res.status(500).json({
            success: false,
            error: 'Email delivery failed.'
        });
    }
});

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 BrewStack server running on port ${PORT}`);
});
