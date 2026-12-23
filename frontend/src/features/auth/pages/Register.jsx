import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import "../auth.form.scss"
import EmailOtpForm from '../components/EmailOtpForm'

const Register = () => {
    const { loading, sessionError } = useAuth()

    if (loading) {
        return (
            <main className="auth-page">
                <div className="auth-loading" role="status">Creating your account<span>...</span></div>
            </main>
        )
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="signup-title">
                <Link className="auth-brand" to="/">
                    <span className="auth-brand-mark" aria-hidden="true">i</span>
                    <span>intervyoo<span className="auth-brand-dot">.</span></span>
                </Link>

                <div className="auth-heading">
                    <p className="auth-eyebrow">Get started</p>
                    <h1 id="signup-title">Your next chapter<br />starts here.</h1>
                    <p>Create an account and make your next interview count.</p>
                </div>

                <EmailOtpForm mode="signup" sessionError={sessionError} />

                <p className="auth-switch">Already have an account? <Link to={"/login"}>Sign in</Link></p>
            </section>
            <p className="auth-footer">A little preparation goes a long way.</p>
        </main>
    )
}

export default Register
