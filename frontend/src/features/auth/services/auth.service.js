import api from "../../../services/api.service";

export async function registerService(payload){
    const response = await api.post("/api/auth/register", payload)

    return response.data.data
}

export async function loginService(payload){
    const response = await api.post("/api/auth/login", payload)

    return response.data.data
}