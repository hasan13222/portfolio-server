import { model, Schema } from "mongoose";


const experienceSchema = new Schema(
    {
        company: {
            type: String,
            required: true,
        },
        designation: {
            type: String,
            required: true,
        },
        start_date: {
            type: Date,
            required: true,
        },
        end_date: {
            type: [String, Date],
            required: true,
        },
    }
)

export const Experience = model('Experience', experienceSchema)