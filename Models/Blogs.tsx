import mongoose from "mongoose";

let BlogSchema = new mongoose.Schema({
    user: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"] },
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    content: { type: String, required: true },
    imageId:{ type: String, required: true }
})

export const BlogModel = mongoose.models.blogs || mongoose.model('blogs', BlogSchema);