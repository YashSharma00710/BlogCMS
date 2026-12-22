import { UserModel } from "@/Models/User"
import { Connectdb } from "@/mongoDB/connectdb"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

interface Data {
    data: string,
    password: string
}
export async function POST(req: Request) {
    try {
        let data: Data = await req.json();
        if (!data.data || !data.password) {
            return Response.json(
                { message: "Username/email and password are required" },
                { status: 400 }
            );
        }
        //username or email and password
        await Connectdb();
        let name = await UserModel.findOne({
            $or: [
                { username: { $eq: data.data } },
                { email: { $eq: data.data } }
            ]
        })
        if (!name) {
            return Response.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }
        let passValue = await bcrypt.compare(data.password, name.password)
        if (!passValue) {
            return Response.json(
                { message: "The password is wrong" },
                { status: 401 }
            )
        }
        const token = jwt.sign(
            { userId: name._id.toString(), username: name.username, role: name.role },
            process.env.JWT_SECRET!,
            { expiresIn: "7d" }
        )

        const cookieStore = await cookies();
        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/"
        });

        return Response.json({
            message: "Login successFully",
            user: {
                username: name.username,
                role: name.role
            }
        })
    } catch (error) {
        console.error("login error:", error);
        return Response.json({
            message: "Internal server error",
        }, { status: 500 });
    }
}