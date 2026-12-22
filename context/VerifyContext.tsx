"use client"
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react'

interface User {
    username: string,
    role: string
}
interface AuthContextType {
    user: User | null;
    setUser: (user: User | null) => void;
}
const VerifyContext = createContext<AuthContextType | undefined>(undefined);

export const VerifyProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    useEffect(() => {
        async function verifyUser() {
            try {
                const response = await fetch("/api/verifyTokenLogic");

                if (!response.ok) {
                    setUser(null);
                    return;
                }

                const data = await response.json();
                setUser(data?.user ?? null);
            } catch (error) {
                console.error("Token verification failed:", error);
                setUser(null);
            }
        }

        verifyUser();
    }, []);

    return (
        <VerifyContext.Provider value={{ user, setUser }}>
            {children}
        </VerifyContext.Provider>
    );
}

export function UseVerify() {
    const context = useContext(VerifyContext);

    if (!context) {
        throw new Error("useVerify must be used inside VerifyProvider");
    }

    return context;
}