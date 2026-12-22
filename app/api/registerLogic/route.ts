import { UserModel } from "@/Models/User";
import { Connectdb } from "@/mongoDB/connectdb";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

interface User {
    username: string;
    email: string;
    password: string;
    role?: string
}

export async function POST(req: Request) {
    try {
        await Connectdb();
        const body: User = await req.json();
        const { username, email, password, role } = body;
        let userExit = await UserModel.findOne({ $or: [{ username }, { email }] });
        if (userExit) {
            return Response.json({
                message: "User is already exits with this credential",
                username,
                email
            }, { status: 409 })
        }

        let hashPass = await bcrypt.hash(password, 10)
        let user = await UserModel.create({ username, email, password: hashPass, role });
        let token = jwt.sign({ username, role: user.role }, process.env.JWT_SECRET!, { expiresIn: "7d" })
        let cookieStore = await cookies();
        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/"
        });
        return Response.json({
            message: "User registered successFully",
            user
        }, { status: 201 })
    } catch (error) {
        console.error("Registration error:", error);

        return Response.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}