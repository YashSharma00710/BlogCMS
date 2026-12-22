import { Connectdb } from "@/mongoDB/connectdb";
import { BlogModel } from "@/Models/Blogs";
import { verifyUser } from "@/utils/VerifyUser";

export const GET = async (request: Request) => {
    await Connectdb();
    const currentUser = await verifyUser();

    if (!currentUser?.username) {
        return Response.json({
            blogData: [],
            totalPages: 1,
            totalBlogs: 0
        });
    }

    const { searchParams } = new URL(request.url);
    const pageParam = searchParams.get("page");
    if (!pageParam) {
        const blogData = await BlogModel.find({ user: currentUser.username })
            .sort({ _id: -1 });
        const totalBlogs = blogData.length;

        return Response.json({
            blogData,
            totalPages: 1,
            totalBlogs
        });
    }

    const page = Number(searchParams.get("page")) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;

    const totalBlogs = await BlogModel.find({ user: currentUser.username }).countDocuments();
    const blogData = await BlogModel.find({ user: currentUser.username })
        .sort({ _id: -1 })
        .skip(skip)
        .limit(limit);

    return Response.json({
        blogData,
        totalPages: Math.ceil(totalBlogs / limit) || 1,
        totalBlogs
    })
}