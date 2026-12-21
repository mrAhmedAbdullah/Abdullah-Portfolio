const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// Serve static files from the 'public' directory
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/contact', async (req, res) => {
    const { name, email, phone, message } = parseBody(req);
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL,
            pass: process.env.PASSWORD
        }
    });
     try{
        await transporter.sendMail({
        from: email,
        to: process.env.EMAIL_USER,
        subject: `Portfolio Inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message}`
        });
        res.status(200).json({ message: 'Enquiry sent successfully' });
     } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ message: 'Something went wrong! Please try again later.' });
     }
     });
     if(require.main === module) {
     app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
   }
   module.exports = app;