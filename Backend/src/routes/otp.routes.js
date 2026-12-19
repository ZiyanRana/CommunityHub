import express from "express";
import { getOtp, verifyOtp } from "../controllers/otp.controller.js";

const otpRouter = express.Router();

// Path: /api/v1/otp
otpRouter.post('/send', getOtp);
otpRouter.post('/verify', verifyOtp);

export default otpRouter;