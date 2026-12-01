import { Router } from 'express';
import { UserController } from './user.controller';
import { auth } from '../../middleware/auth.middleware';

const router = Router();
const userController = new UserController();

router.post('/signup', userController.signup);
router.post('/register', userController.signup);
router.post('/send-otp', userController.sendVerificationOtp);
router.post('/verify-email', userController.verifyEmailOtp);
router.post('/login', userController.login);
router.post('/2fa/enable', auth, userController.requestEnableTwoFactor);
router.post('/2fa/verify', auth, userController.confirmEnableTwoFactor);
router.post('/2fa/login-confirm', userController.confirmLoginTwoFactor);
router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password', userController.resetPassword);
router.post('/google', userController.googleAuth);
router.post('/logout', auth, userController.logout);
router.get('/profile', auth, userController.getProfile);
router.post('/follow/:id', auth, userController.toggleFollow);

export default router;