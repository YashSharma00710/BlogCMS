import { UserModel } from "@/Models/User";

export const POST = async (req: Request) => {
    const data = await req.json();

    console.log(data.value)
    const searchData = await UserModel.find({ username: { $regex: data.value, $options: "i" } }).select("username")
    return Response.json({
        message: searchData
    }, { status: 200 })
}