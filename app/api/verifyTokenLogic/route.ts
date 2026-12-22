import { NextResponse } from "next/server";
import { verifyUser } from "@/utils/VerifyUser";

export const GET = async () => {
    try {
        const user = await verifyUser();

        if (!user) {
            return NextResponse.json(
                { message: "Invalid or missing token" },
                { status: 401 }
            );
        }

        return NextResponse.json({
            message: "Token verified successfully",
            user
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
};