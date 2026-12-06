const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        unique:[true, "Username already taken"],
        required: true,
    },

    email:{
        type:String,
        unique:[true, "Account already exists with this email address"],
        required:true,
        lowercase:true,
        trim:true,
    },

    googleId:{
        type:String,
        unique:true,
        sparse:true,
    },

    password:{
        type:String,
        select:false,
    }

})

const userModel = mongoose.model("users", userSchema)
module.exports = userModel