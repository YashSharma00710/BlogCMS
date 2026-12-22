import mongoose from "mongoose";
let UserSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: 'user' },
})

export const UserModel = mongoose.models.user || mongoose.model('user', UserSchema);