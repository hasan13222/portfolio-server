import { model, Schema } from "mongoose";


const educationSchema = new Schema(
    {
        institution: {
            type: String,
            required: true,
        },
        course: {
            type: String,
            required: true,
        },
        start_date: {
            type: Date,
            required: true,
        },
        end_date: {
            type: Date,
            required: true,
        },
    }
)

export const Education = model('Education', educationSchema)