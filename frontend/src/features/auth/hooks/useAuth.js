import { useContext } from "react";
import { AuthContext } from "../auth-context";
import {login,logout,signup,verifyOtp} from "../services/auth.api"

export const useAuth = ()=>{
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    const {user, setUser, loading, sessionError, setSessionError} = context

    const startEmailAuth = (mode, credentials) => {
        setSessionError("")
        return mode === "signup" ? signup(credentials) : login(credentials)
    }

    const loginWithPassword = async (credentials) => {
        setSessionError("")
        const data = await login(credentials)
        if (!data?.user) {
            throw new Error("The server returned invalid account information.")
        }
        setUser(data.user)
        return data
    }

    const verifyEmailOtp = async (verification) => {
        const data = await verifyOtp(verification)
        if (!data?.user) {
            throw new Error("The server returned invalid account information.")
        }
        setUser(data.user)
        setSessionError("")
        return data
    }

    const handleLogout = async ()=>{
        await logout()
        setUser(null)
    }

    return {user,loading,sessionError,startEmailAuth,loginWithPassword,verifyEmailOtp,handleLogout}
}