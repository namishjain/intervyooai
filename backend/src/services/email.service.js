const nodemailer = require("nodemailer")

function getSmtpConfig(){
    const port = Number(process.env.SMTP_PORT)
    const secureValue = process.env.SMTP_SECURE
    if(
        !process.env.SMTP_HOST ||
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535 ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASSWORD ||
        !process.env.EMAIL_FROM ||
        !["true", "false"].includes(secureValue)
    ){
        const error = new Error("SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, and EMAIL_FROM must be configured")
        error.statusCode = 503
        error.userMessage = "Email verification is temporarily unavailable. Please try again later."
        throw error
    }

    return {
        host:process.env.SMTP_HOST,
        port,
        secure:secureValue === "true",
        requireTLS:secureValue === "false",
        auth:{
            user:process.env.SMTP_USER,
            pass:process.env.SMTP_PASSWORD,
        },
        connectionTimeout:10000,
        greetingTimeout:10000,
        socketTimeout:10000,
        tls:{minVersion:"TLSv1.2"},
    }
}

async function sendVerificationCode(email, otp){
    const smtpConfig = getSmtpConfig()
    try{
        const transporter = nodemailer.createTransport(smtpConfig)
        await transporter.sendMail({
            from:process.env.EMAIL_FROM,
            to:email,
            subject:"Your Intervyoo verification code",
            text:`Your Intervyoo verification code is ${otp}. It expires in 10 minutes.`,
        })
    } catch(error){
        const serviceError = new Error("Unable to deliver email verification code", {cause:error})
        serviceError.statusCode = 503
        serviceError.userMessage = "Email verification is temporarily unavailable. Please try again later."
        throw serviceError
    }
}

module.exports = {sendVerificationCode}
