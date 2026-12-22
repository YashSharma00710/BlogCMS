
import { Connectdb } from "@/mongoDB/connectdb";
import { BlogModel } from "@/Models/Blogs";
import mongoose from "mongoose";
import client from "@/services/imagekit";

export const DELETE = async (req: Request) => {
    try {
        const { blogId, imageId } = await req.json();

        // Validate ObjectId
        if (!mongoose.isValidObjectId(blogId)) {
            return Response.json(
                { message: "Invalid blog ID" },
                { status: 400 }
            );
        }

        await Connectdb();

        const deletedBlog = await BlogModel.findByIdAndDelete(blogId);

        if (!deletedBlog) {
            return Response.json(
                { message: "Blog not found" },
                { status: 404 }
            );
        }
        const uploadImage = await client.files.delete(imageId);
        return Response.json({
            success: true,
            message: "Blog deleted successfully",
            deletedBlog,
            uploadImage
        }, { status: 200 });

    } catch (error) {
        return Response.json(
            { message: "Something went wrong" },
            { status: 500 }
        );
    }
};
