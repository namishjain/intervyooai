const mongoose = require("mongoose")

const emailVerificationSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
        lowercase:true,
        trim:true,
    },
    purpose:{
        type:String,
        enum:["signup", "login"],
        required:true,
    },
    otpHash:{
        type:String,
        required:true,
    },
    passwordHash:{
        type:String,
        select:false,
    },
    attempts:{
        type:Number,
        default:0,
        required:true,
    },
    expiresAt:{
        type:Date,
        required:true,
        expires:0,
    },
}, {timestamps:true})

emailVerificationSchema.index({email:1, purpose:1}, {unique:true})

module.exports = mongoose.model("emailVerifications", emailVerificationSchema)
