import { Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import EmailOtpForm from '../components/EmailOtpForm'

const Login = () => {
    const { loading, sessionError } = useAuth()

    if (loading) {
        return (
            <main className="auth-page">
                <div className="auth-loading" role="status">Signing you in<span>...</span></div>
            </main>
        )
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="login-title">
                <Link className="auth-brand" to="/">
                    <span className="auth-brand-mark" aria-hidden="true">i</span>
                    <span>intervyoo<span className="auth-brand-dot">.</span></span>
                </Link>

                <div className="auth-heading">
                    <p className="auth-eyebrow">Welcome back</p>
                    <h1 id="login-title">Good to see you.</h1>
                    <p>Sign in to pick up where your preparation left off.</p>
                </div>

                <EmailOtpForm mode="login" sessionError={sessionError} />

                <p className="auth-switch">New to intervyoo? <Link to={"/register"}>Create an account</Link></p>
            </section>
            <p className="auth-footer">A little preparation goes a long way.</p>
        </main>
    )
}

export default Login
