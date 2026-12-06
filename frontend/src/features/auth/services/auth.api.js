import { api } from "../../../lib/api"

export async function signup(credentials){
    const response = await api.post("/api/auth/signup", credentials)
    return response.data
}

export async function login(credentials){
    const response = await api.post("/api/auth/login", credentials)
    return response.data
}

export async function verifyOtp(verification){
    const response = await api.post("/api/auth/verify-otp", verification)
    return response.data
}

export async function logout(){
    const response = await api.get("/api/auth/logout")
    return response.data
}

export async function getMe(){
    const response = await api.get("/api/auth/get-me")
    return response.data
}
