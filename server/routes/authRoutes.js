import express from 'express'
import { isAuthenticated, login, logOut, register, resetPassword, sendResetOtp, sendVerifyOtp, verifyEmail } from '../controllers/authController.js'
import authMiddleware from '../middleware/authMiddleware.js'


const authRouter = express.Router()

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', logOut);
authRouter.post('/send-verify-otp', authMiddleware , sendVerifyOtp);
authRouter.post('/verify-account', authMiddleware , verifyEmail);
authRouter.get('/is-auth', authMiddleware , isAuthenticated);
authRouter.post('/send-reset-otp', sendResetOtp);
authRouter.post('/reset-password', resetPassword);


export default authRouter