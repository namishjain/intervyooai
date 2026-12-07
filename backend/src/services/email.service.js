function getBrevoConfig(){
    if(!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL){
        const error = new Error("BREVO_API_KEY and BREVO_SENDER_EMAIL must be configured")
        error.statusCode = 503
        error.userMessage = "Email verification is temporarily unavailable. Please try again later."
        throw error
    }

    return {
        apiKey:process.env.BREVO_API_KEY,
        senderEmail:process.env.BREVO_SENDER_EMAIL,
        senderName:process.env.BREVO_SENDER_NAME,
    }
}

async function sendVerificationCode(email, otp){
    const config = getBrevoConfig()
    try{
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method:"POST",
            headers:{
                "api-key":config.apiKey,
                "content-type":"application/json",
            },
            body:JSON.stringify({
                sender:{
                    email:config.senderEmail,
                    ...(config.senderName ? {name:config.senderName} : {}),
                },
                to:[{email}],
                subject:"Your Intervyoo verification code",
                textContent:`Your Intervyoo verification code is ${otp}. It expires in 10 minutes.`,
            }),
            signal:AbortSignal.timeout(10000),
        })

        if(!response.ok){
            const responseBody = await response.text()
            throw new Error(`Brevo API request failed with status ${response.status}: ${responseBody}`)
        }
    } catch(error){
        const serviceError = new Error("Unable to deliver email verification code", {cause:error})
        serviceError.statusCode = 503
        serviceError.userMessage = "Email verification is temporarily unavailable. Please try again later."
        throw serviceError
    }
}

module.exports = {sendVerificationCode}
