// api/contact.js
const nodemailer = require('nodemailer');

function escapeHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function parseBody(req) {
    if (!req.body) return {};
    if (typeof req.body === 'string') {
        try { return JSON.parse(req.body); } catch { return {}; }
    }
    return req.body;
}

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('Missing EMAIL_USER or EMAIL_PASS environment variables.');
        return res.status(500).json({ success: false, message: 'Email service is not configured.' });
    }

    const body = parseBody(req);
    const name    = String(body.name    || '').trim();
    const email   = String(body.email   || '').trim();
    const phone   = String(body.phone   || '').trim();
    const message = String(body.message || '').trim();
    const digitsOnly = phone.replace(/\D/g, '');

    if (!name || !email || !phone || !message) {
        return res.status(400).json({ success: false, message: 'Please fill out all fields including mobile number.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return res.status(400).json({ success: false, message: 'Please enter a valid mobile number.' });
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    try {
        await transporter.sendMail({
            from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,   // ✅ fixed: must be your Gmail
            to: process.env.EMAIL_USER,
            replyTo: email,                                            // ✅ visitor's address here
            subject: `Portfolio Inquiry from ${name}`,
            text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`,
            html: `
                <p><strong>Name:</strong> ${escapeHtml(name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(email)}</p>
                <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
                <p><strong>Message:</strong><br>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
            `
        });

        return res.status(200).json({ success: true, message: 'Your enquiry has been sent successfully!' });
    } catch (error) {
        console.error('Contact mail error:', error);
        return res.status(500).json({ success: false, message: 'Something went wrong! Please try again later.' });
    }
};