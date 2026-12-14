import { model, Schema } from "mongoose";


const summarySchema = new Schema(
    {
        title: {
            type: String,
            required: true,
        },
        subtitle:{
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        picture: {
            type: String,
            required: true,
        }
    }
)

export const Summary = model('Summary', summarySchema)