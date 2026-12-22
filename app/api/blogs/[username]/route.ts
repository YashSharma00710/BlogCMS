import { BlogModel } from "@/Models/Blogs";
import { Connectdb } from "@/mongoDB/connectdb";
import { success } from "zod";

export const GET = async (
    _request: Request,
    { params }: { params: Promise<{ username: string }> }
) => {
    try {
        const { username } = await params;
        if (!username.trim()) {
            return Response.json({ message: "A username is required." }, { status: 400 });
        }


        const { searchParams } = new URL(_request.url);
        const page = Number(searchParams.get("page")) || 1;
        const limit = 6;
        const skip = (page - 1) * limit;
        const totalBlogs = await BlogModel.find({ user: username }).countDocuments();

        await Connectdb();
        const blogData = await BlogModel.find({ user: username })
            .select("user title description image content")
            .sort({ _id: -1 })
            .skip(skip)
            .limit(limit);

        return Response.json(
            {
                success: true,
                blogData,
                totalPages: Math.ceil(totalBlogs / limit),
                totalBlogs
            }
        );
    } catch (error) {
        console.error("Unable to load public user blogs:", error);
        return Response.json({ success: false, message: "Unable to load this user's blogs." }, { status: 500 });
    }
};
