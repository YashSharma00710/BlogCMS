import { BlogModel } from '@/Models/Blogs';
import { Connectdb } from '@/mongoDB/connectdb';
import { verifyUser } from '@/utils/VerifyUser';
import mongoose from 'mongoose';
import client from '@/services/imagekit';

interface Data {
    _id: string,
    title: string,
    description: string,
    image: string,
    content: string,
}

export const POST = async (req: Request) => {
    const blogID = await req.json();
    console.log(blogID)
    if (!mongoose.Types.ObjectId.isValid(blogID.id)) {
        return Response.json(
            { message: "Invalid blog ID" },
            { status: 400 }
        )
    }
    await Connectdb()
    const blogForEdit = await BlogModel.findOne({ _id: { $eq: blogID.id } })
    return Response.json({
        message: "The blog is found succesFully",
        blogForEdit
    }, { status: 200 })
}


export const PATCH = async (req: Request) => {

    const checkingUser = await verifyUser();
    if (!checkingUser) {
        return Response.json({
            message: "The user is not Validate"
        }, { status: 401 })
    }
    const data = await req.formData();
    console.log(data)
    let image = data.get("image")
    let imageId = data.get("imageId")
    console.log("ImageId:", imageId)

    let uploadImage;
    if (image instanceof File) {
        uploadImage = await client.files.upload({
            file: image,
            fileName: image.name,
            folder: "/blogCMS-images"
        });
        // console.log("imagekit Images:", uploadImage)
    }
    let updatedData;

    await Connectdb();
    if (image instanceof File && image.size > 0) {
        if (typeof imageId === "string" && imageId.length > 0) {
            const response = await client.files.delete(imageId);
            console.log("Purani ImageHat gyi:", response)
        }
        updatedData = await BlogModel.findByIdAndUpdate(data.get("_id"), { $set: { title: data.get("title"), description: data.get("description"), image: uploadImage?.url, content: data.get("content"), imageId: uploadImage?.fileId } }, { returnDocument: 'after' });
    } else {
        updatedData = await BlogModel.findByIdAndUpdate(data.get("_id"), { $set: { title: data.get("title"), description: data.get("description"), content: data.get("content") } }, { returnDocument: 'after' });

    }

    console.log("updatedData:", updatedData)

    if (!updatedData) {
        return Response.json({
            message: "There is some issue"
        }, { status: 401 })
    }

    return Response.json({
        message: "The Blog is updated",
        updatedData
    }, { status: 201 })
}