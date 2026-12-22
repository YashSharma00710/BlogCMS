import z from "zod"
import client from "@/services/imagekit"
import { BlogModel } from "@/Models/Blogs"
import { Connectdb } from "@/mongoDB/connectdb"
import { verifyUser } from "@/utils/VerifyUser"

const Data = z.object({
    title: z.string(),
    description: z.string(),
    content: z.string()
})

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
]

export const POST = async (req: Request) => {

    const formData = await req.formData();
    // console.log(formData)
    const image = formData.get("image");

    if (!(image instanceof File)) {
        return Response.json(
            { message: "Image is required" },
            { status: 400 }
        );
    }
    if (!allowedTypes.includes(image.type)) {
        return Response.json({
            message: "Only JPG, PNG and WEBP images are allowed"
        }, { status: 400 });
    }
    const data = {
        title: formData.get("title"),
        description: formData.get("description"),
        content: formData.get("content")
    }

    const parsedData = Data.safeParse(data)

    if (!parsedData.success) {
        return Response.json({
            message: "Invalid data",
        })
    }

    const uploadImage = await client.files.upload({
        file: image,
        fileName: image.name,
        folder: "/blogCMS-images"
    });

    console.log(uploadImage.fileId)

    const systemUser = await verifyUser()
    // console.log(systemUser)

    await Connectdb();
    const blog = await BlogModel.create({ user: systemUser?.username, role: systemUser?.role, title: data?.title, description: data?.description, image: uploadImage?.url, content: data?.content, imageId: uploadImage?.fileId })

    return Response.json({
        message: "Hey iam yash taking Blog info",
        blog
    }, { status: 201 })
}