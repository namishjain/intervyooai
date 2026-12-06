const {Router} = require('express')
const authController = require('../controllers/auth.controller')
const authMiddleware = require("../middlewares/auth.middleware")

const authRouter = Router()

/**
 * @route POST /api/auth/signup
 * @description Start email-verified account registration
 * @access Public
 */
authRouter.post("/signup", authController.signupController)

/**
 * @route POST /api/auth/login
 * @description Verify password and send an email verification code
 * @access Public
 */
authRouter.post("/login", authController.loginController)

/**
 * @route POST /api/auth/verify-otp
 * @description Verify an email code and create a session
 * @access Public
 */
authRouter.post("/verify-otp", authController.verifyOtpController)

/**
 * @route GET /api/auth/logout
 * @description clear token from user and add the token in the blacklist
 * @access Public
 */
authRouter.get("/logout", authController.logoutUserController)

/**
 * @route GET /api/auth/get-me
 * @description get the current logged in user details
 * @access private
 */
authRouter.get("/get-me", authMiddleware, authController.getMeController)

module.exports = authRouter
