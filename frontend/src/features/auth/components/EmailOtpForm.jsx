import { useState } from "react"
import { useNavigate } from "react-router"
import { getErrorMessage } from "../../../lib/error-message"
import { useAuth } from "../hooks/useAuth"

const EmailOtpForm = ({ mode, sessionError }) => {
    const navigate = useNavigate()
    const { startEmailAuth, loginWithPassword, verifyEmailOtp } = useAuth()
    const [stage, setStage] = useState("credentials")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [otp, setOtp] = useState("")
    const [error, setError] = useState("")
    const [notice, setNotice] = useState("")
    const [busy, setBusy] = useState(false)
    const isSignup = mode === "signup"

    const requestOtp = async () => {
        setError("")
        setNotice("")
        setBusy(true)
        try {
            const credentials = { email, password }
            if (isSignup) {
                credentials.confirmPassword = confirmPassword
            }
            const result = await startEmailAuth(mode, credentials)
            setOtp("")
            setStage("otp")
            setNotice(result?.message || "If the details are eligible, a verification code has been sent.")
        } catch (requestError) {
            setError(getErrorMessage(
                requestError,
                isSignup ? "Unable to start registration. Please try again." : "Unable to sign in. Please try again.",
            ))
        } finally {
            setBusy(false)
        }
    }

    const handleCredentialsSubmit = async (event) => {
        event.preventDefault()
        setError("")
        const passwordBytes = new TextEncoder().encode(password).length
        if (passwordBytes > 72) {
            setError("Your password must be no more than 72 UTF-8 bytes.")
            return
        }
        if (isSignup && password !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }
        if (isSignup) {
            await requestOtp()
            return
        }

        setBusy(true)
        try {
            await loginWithPassword({ email, password })
            navigate("/")
        } catch (loginError) {
            setError(getErrorMessage(loginError, "Unable to sign in. Please try again."))
        } finally {
            setBusy(false)
        }
    }

    const handleOtpSubmit = async (event) => {
        event.preventDefault()
        setError("")
        setBusy(true)
        try {
            await verifyEmailOtp({ email, otp, purpose: mode })
            navigate("/")
        } catch (verificationError) {
            setError(getErrorMessage(
                verificationError,
                "Unable to verify the code. Please try again.",
            ))
        } finally {
            setBusy(false)
        }
    }

    const handleResend = async () => {
        await requestOtp()
    }

    return (
        <form
            className="auth-form"
            onSubmit={stage === "credentials" ? handleCredentialsSubmit : handleOtpSubmit}
        >
            {(error || sessionError) && (
                <p className="auth-error" role="alert">{error || sessionError}</p>
            )}
            {notice && <p className="auth-notice" role="status">{notice}</p>}

            {stage === "credentials" ? (
                <>
                    <div className="input-group">
                        <label htmlFor={`${mode}-email`}>Email address</label>
                        <input
                            id={`${mode}-email`}
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            maxLength={254}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor={`${mode}-password`}>Password</label>
                        <input
                            id={`${mode}-password`}
                            name="password"
                            type="password"
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            placeholder={isSignup ? "At least 8 characters" : "Your password"}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            minLength={isSignup ? 8 : undefined}
                            maxLength={72}
                            required
                        />
                    </div>
                    {isSignup && (
                        <>
                            <div className="input-group">
                                <label htmlFor={`${mode}-confirm-password`}>Confirm password</label>
                                <input
                                    id={`${mode}-confirm-password`}
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Re-enter your password"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    minLength={8}
                                    maxLength={72}
                                    required
                                />
                            </div>
                            <p className="auth-hint">Use at least 8 characters. Passwords are limited to 72 UTF-8 bytes.</p>
                        </>
                    )}
                    <button className="button primary-button" type="submit" disabled={busy}>
                        {busy
                            ? (isSignup ? "Sending code..." : "Signing in...")
                            : (isSignup ? "Continue with email" : "Sign in")}
                        <span aria-hidden="true">↗</span>
                    </button>
                </>
            ) : (
                <>
                    <p className="auth-otp-help">
                        Enter the 6-digit code sent to <strong>{email}</strong>.
                    </p>
                    <div className="input-group">
                        <label htmlFor={`${mode}-otp`}>Email verification code</label>
                        <input
                            id={`${mode}-otp`}
                            name="otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            placeholder="000000"
                            value={otp}
                            onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                            pattern="[0-9]{6}"
                            maxLength={6}
                            required
                        />
                    </div>
                    <button className="button primary-button" type="submit" disabled={busy}>
                        {busy ? "Verifying..." : "Verify and create account"}
                        <span aria-hidden="true">↗</span>
                    </button>
                    <button className="auth-text-button" type="button" onClick={handleResend} disabled={busy}>
                        Resend code
                    </button>
                    <button
                        className="auth-text-button"
                        type="button"
                        onClick={() => {
                            setError("")
                            setNotice("")
                            setStage("credentials")
                        }}
                        disabled={busy}
                    >
                        Change email or password
                    </button>
                </>
            )}
        </form>
    )
}

export default EmailOtpForm
