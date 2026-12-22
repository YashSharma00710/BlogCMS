import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export const verifyUser = async () => {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return null;
        }

        const secretKey = process.env.JWT_SECRET;

        if (!secretKey) {
            throw new Error("JWT_SECRET is not configured");
        }

        const decodedToken = jwt.verify(token, secretKey);

        if (typeof decodedToken === "string") {
            return null;
        }

        return decodedToken;

    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return null;
        }

        throw error;
    }
};