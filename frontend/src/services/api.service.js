import axios from "axios"

const api = axios.create({baseURL: import.meta.env.VITE_BASE_URL})

api.interceptors.request.use((config) => {
    const storedSession = sessionStorage.getItem("geoAssist-session")

    if (storedSession) {
        const token = JSON.parse(storedSession)

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
    }

    return config
})

export default api