import { model, Schema } from "mongoose";


const projectSchema = new Schema(
    {
        picture: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        live_link: {
            type: String,
            required: true,
        },
        code_link: {
            type: String,
        },
        features: String,
        name: String
    }
)

export const Project = model('Project', projectSchema)