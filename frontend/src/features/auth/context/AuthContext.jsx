
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    async function loadingJson() {
        try {
            const storedUser = sessionStorage.getItem("geoAssist-user");
            const storedSession = sessionStorage.getItem("geoAssist-session");

            const parsedUser = storedUser ? JSON.parse(storedUser) : null;
            const parsedSession = storedSession ? JSON.parse(storedSession) : null;

            setUser(parsedUser);
            setSession(parsedSession);
            
            setIsAuthenticated(Boolean(parsedUser && parsedSession));
        } catch (error) {
            console.error(error)
            sessionStorage.removeItem("geoAssist-user");
            sessionStorage.removeItem("geoAssist-session");

            setUser(null);
            setSession(null);
            setIsAuthenticated(false);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        async function initAuth() {
            await loadingJson();
        }
        initAuth()
    }, []);

    function login(userData, sessionData) {
        setUser(userData);
        setSession(sessionData);
        setIsAuthenticated(true);

        sessionStorage.setItem("geoAssist-user", JSON.stringify(userData));
        sessionStorage.setItem("geoAssist-session", JSON.stringify(sessionData));
    }

    function logout() {
        setUser(null);
        setSession(null);
        setIsAuthenticated(false);

        sessionStorage.removeItem("geoAssist-user");
        sessionStorage.removeItem("geoAssist-session");
    }

    const value = {
        user,
        session,
        isAuthenticated,
        isLoading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
}
