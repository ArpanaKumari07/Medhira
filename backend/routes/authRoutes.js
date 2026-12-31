import express from 'express';
import { body } from 'express-validator';
import {
    register,
    login,
    googleAuth,
    getProfile,
    getUserPublicProfile,
    updateProfile,
    changePassword,
    updateProfileImage,
} from '../controllers/authController.js';
import protect from "../middleware/auth.js";
import upload from '../config/multer.js';
import validate from '../middleware/validate.js';
const router = express.Router();

// Validation middleware
const registerValidation = [
    body('username')
        .trim()
        .isLength({ min: 3 })
        .withMessage('Username must be at least 3 characters long'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .notEmpty()
        .withMessage('Please provide a password'),
];

// Public routes
router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/google', googleAuth);

// Protected routes 
router.get('/me', protect, getProfile); // alias for auth check on app load
router.get('/profile/:id', protect, getUserPublicProfile);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/change-password', protect, changePassword);
router.put('/profile-image', protect, upload.single('image'), updateProfileImage);

export default router;