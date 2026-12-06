const crypto = require("node:crypto")
const bcrypt = require("bcryptjs")
const userModel = require("../models/user.model")
const emailVerificationModel = require("../models/email-verification.model")
const emailService = require("../services/email.service")
const jwt = require("jsonwebtoken")
const tokenBlackListModel = require("../models/blacklist.model")

const OTP_EXPIRATION_MINUTES = 10
const MAX_OTP_ATTEMPTS = 5
const OTP_RESPONSE_MESSAGE = "If the supplied details are eligible, a verification code has been sent."

function getTokenCookieOptions(){
    const isProduction = process.env.NODE_ENV === "production"
    return {
        httpOnly:true,
        sameSite:isProduction ? "none" : "lax",
        secure:isProduction,
    }
}

function issueSessionCookie(user, res){
    if(!process.env.JWT_SECRET){
        const error = new Error("JWT_SECRET is not configured")
        error.statusCode = 503
        error.userMessage = "Sign-in is temporarily unavailable. Please try again later."
        throw error
    }

    const token = jwt.sign(
        {id:user._id, username: user.username},
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
    )
    res.cookie("token", token, {
        ...getTokenCookieOptions(),
        maxAge: 24 * 60 * 60 * 1000,
    })
}

function normalizeEmail(value){
    if(typeof value !== "string"){
        return null
    }
    const email = value.trim().toLowerCase()
    if(email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        return null
    }
    return email
}

function validatePassword(value){
    return typeof value === "string" &&
        Buffer.byteLength(value, "utf8") >= 8 &&
        Buffer.byteLength(value, "utf8") <= 72
}

async function createEmailVerification({email, purpose, passwordHash}){
    const otp = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0")
    const otpHash = await bcrypt.hash(otp, 10)
    const expiresAt = new Date(Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000)

    await emailVerificationModel.findOneAndUpdate(
        {email, purpose},
        {$set:{otpHash, passwordHash, attempts:0, expiresAt}},
        {upsert:true, new:true, runValidators:true}
    )

    try{
        await emailService.sendVerificationCode(email, otp)
    } catch(error){
        await emailVerificationModel.deleteOne({email, purpose, otpHash})
        throw error
    }
}

async function signupController(req, res){
    const email = normalizeEmail(req.body?.email)
    const password = req.body?.password
    const confirmPassword = req.body?.confirmPassword
    if(!email || !validatePassword(password)){
        return res.status(400).json({
            message:"Enter a valid email address and a password between 8 and 72 bytes."
        })
    }
    if(typeof confirmPassword !== "string" || password !== confirmPassword){
        return res.status(400).json({message:"Passwords do not match."})
    }

    const existingAccount = await userModel.exists({email})
    if(existingAccount){
        return res.status(409).json({message:"An account already exists with this email address."})
    }

    const passwordHash = await bcrypt.hash(password, 12)
    await createEmailVerification({email, purpose:"signup", passwordHash})
    return res.status(202).json({message:OTP_RESPONSE_MESSAGE})
}

async function loginController(req, res){
    const email = normalizeEmail(req.body?.email)
    const password = req.body?.password
    if(!email || typeof password !== "string" || password.length === 0 || Buffer.byteLength(password, "utf8") > 72){
        return res.status(400).json({message:"Enter a valid email address and password."})
    }

    const user = await userModel.findOne({email}).select("+password")
    if(!user){
        return res.status(404).json({message:"No account exists with this email address. Please create an account."})
    }
    if(!user.password){
        return res.status(401).json({message:"This account does not have a password set. Please contact support."})
    }
    if(!await bcrypt.compare(password, user.password)){
        return res.status(401).json({message:"The email or password is incorrect."})
    }

    await createEmailVerification({email, purpose:"login"})
    return res.status(202).json({message:OTP_RESPONSE_MESSAGE})
}

function createUsernameBase(email){
    return email.split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "")
        .slice(0, 24) || "user"
}

async function createUser(verification){
    const existingAccount = await userModel.exists({email:verification.email})
    if(existingAccount){
        const error = new Error("An account already exists with this email address.")
        error.statusCode = 409
        throw error
    }

    const usernameBase = createUsernameBase(verification.email)
    const usernameExists = await userModel.exists({username:usernameBase})
    const username = usernameExists
        ? `${usernameBase.slice(0, 15)}-${crypto.randomBytes(4).toString("hex")}`
        : usernameBase

    return userModel.create({
        username,
        email:verification.email,
        password:verification.passwordHash,
    })
}

async function verifyOtpController(req, res){
    const email = normalizeEmail(req.body?.email)
    const {otp, purpose} = req.body || {}
    if(!email || typeof otp !== "string" || !/^\d{6}$/.test(otp) || !["signup", "login"].includes(purpose)){
        return res.status(400).json({message:"Enter a valid email, verification code, and purpose."})
    }

    const verification = await emailVerificationModel.findOneAndUpdate(
        {email, purpose, expiresAt:{$gt:new Date()}, attempts:{$lt:MAX_OTP_ATTEMPTS}},
        {$inc:{attempts:1}},
        {new:true}
    ).select("+passwordHash")
    if(!verification || !await bcrypt.compare(otp, verification.otpHash)){
        return res.status(400).json({message:"The verification code is invalid or has expired."})
    }

    const consumed = await emailVerificationModel.deleteOne({
        _id:verification._id,
        attempts:verification.attempts,
    })
    if(consumed.deletedCount !== 1){
        return res.status(400).json({message:"The verification code is invalid or has expired."})
    }

    let user
    if(purpose === "signup"){
        if(!verification.passwordHash){
            return res.status(400).json({message:"The signup verification has expired. Please start again."})
        }
        user = await createUser(verification)
    } else {
        user = await userModel.findOne({email})
        if(!user){
            return res.status(401).json({message:"The account could not be found. Please sign in again."})
        }
    }

    issueSessionCookie(user, res)
    return res.status(purpose === "signup" ? 201 : 200).json({
        message:purpose === "signup" ? "User registered successfully" : "User logged in successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email,
        }
    })
}

async function logoutUserController(req,res){
    const token = req.cookies.token
    if(token) {
        await tokenBlackListModel.create({token})
    }
    res.clearCookie("token", getTokenCookieOptions())
    res.status(200).json({
        message:"User logged out successfully"
    })
}

async function getMeController(req,res){
    const user = await userModel.findById(req.user.id)
    if(!user){
        return res.status(401).json({
            message: "Your account could not be found. Please sign in again."
        })
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user:{
            id:user._id,
            name:user.username,
            email:user.email
        }
    })
}

module.exports = {
    signupController,
    loginController,
    verifyOtpController,
    logoutUserController,
    getMeController
}
