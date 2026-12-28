import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../utils/errors.js';

const transporter = nodemailer.createTransport(
    env.isTest
        ? { jsonTransport: true }
        : { service: 'gmail', auth: { user: env.GOOGLE_EMAIL, pass: env.GOOGLE_APP_PASSWORD } }
);

export const outbox = [];

export const verifyEmailServer = async () => {
    if (env.isTest) return;

    try {
        await transporter.verify();
        logger.info('Email server is ready to send messages!');
    } catch (error) {
        logger.error({ err: error }, 'Email server failed to connect');
    }
};

export const sendEmail = async (to, subject, text) => {
    try {
        await transporter.sendMail({ from: `"CommunityHub" <${env.GOOGLE_EMAIL}>`, to, subject, text });
        if (env.isTest) outbox.push({ to, subject, text });
    } catch (error) {
        logger.error({ err: error }, 'Email delivery failed');
        throw new AppError(502, 'Could not send email, please try again');
    }
};
