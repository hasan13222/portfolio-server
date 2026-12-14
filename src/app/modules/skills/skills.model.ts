import { model, Schema } from "mongoose";


const skillSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
        },
    }
)

export const Skill = model('Skill', skillSchema)