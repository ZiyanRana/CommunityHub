import nodemailer from 'nodemailer';
import { GOOGLE_EMAIL, GOOGLE_APP_PASSWORD } from '../config/env.js';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: GOOGLE_EMAIL,
        pass: GOOGLE_APP_PASSWORD
    }
});

transporter.verify((error) => {
    if (error) {
        console.error('Error connecting to email server:', error);
    } else {
        console.log('Email server is ready to send messages!');
    }
});

export const sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `CommunityHub <${GOOGLE_EMAIL}>`,
            to,
            subject,
            text,
            html
        });

        console.log('Email sent: %s', info.messageId);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};
