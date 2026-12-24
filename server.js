require('dotenv').config();

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();

const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_RESUME_MIME_TYPES = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        if (ALLOWED_RESUME_EXTENSIONS.has(ext) && ALLOWED_RESUME_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, DOC, and DOCX resume files are allowed.'));
        }
    }
});

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// SERVE HTML / CSS / JS / IMAGES
// ===============================
app.use(express.static(__dirname));

// ===============================
// GMAIL
// ===============================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ===============================
// CONTACT FORM API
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

        res.status(200).json({
            success: true,
            message: 'Message sent!'
        });

    } catch (error) {
        console.error('Nodemailer Error:', error);

        res.status(500).json({
            success: false,
            error: 'Email delivery failed.'
        });
    }
});

// ===============================
// CAREERS APPLICATION API
// ===============================
app.post('/api/careers', (req, res) => {
    upload.single('resume')(req, res, async (uploadErr) => {
        if (uploadErr) {
            const errorMessage = uploadErr.code === 'LIMIT_FILE_SIZE'
                ? 'Resume file must be 5 MB or smaller.'
                : (uploadErr.message || 'Invalid resume upload.');
            return res.status(400).json({
                success: false,
                error: errorMessage
            });
        }

        const name = (req.body.name || '').trim();
        const email = (req.body.email || '').trim();
        const phone = (req.body.phone || '').trim();
        const resume = req.file;

        if (!name || !email || !phone || !resume) {
            return res.status(400).json({
                success: false,
                error: 'Name, email, phone number, and resume are required.'
            });
        }

        const mailOptions = {
            from: `"BrewStack Careers" <${process.env.EMAIL_USER}>`,
            replyTo: email,
            to: process.env.EMAIL_USER,
            subject: `New Career Application: ${name}`,
            html: `
                <h3>New Career Application</h3>
                <p><strong>Name:</strong> ${escapeHtml(name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(email)}</p>
                <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
                <p><strong>Resume:</strong> ${escapeHtml(resume.originalname)} (${(resume.size / 1024).toFixed(1)} KB)</p>
            `,
            attachments: [
                {
                    filename: resume.originalname,
                    content: resume.buffer,
                    contentType: resume.mimetype
                }
            ]
        };

        try {
            await transporter.sendMail(mailOptions);
            res.status(200).json({
                success: true,
                message: 'Application submitted successfully!'
            });
        } catch (error) {
            console.error('Careers Nodemailer Error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to send application email.'
            });
        }
    });
});

// ===============================
// WEBSITE ROUTE
// ===============================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/careers', (req, res) => {
    res.sendFile(path.join(__dirname, 'careers.html'));
});

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 BrewStack running on port ${PORT}`);
});
