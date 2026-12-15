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
        name: String,
        // Hidden projects stay in the dashboard but are left out of the public GET.
        // Documents saved before this field existed have no value and count as active.
        isActive: {
            type: Boolean,
            default: true,
        },
        // Lower comes first. Ties (e.g. old documents, all 0) fall back to _id, i.e. creation order.
        order: {
            type: Number,
            default: 0,
            index: true,
        },
    }
)

export const Project = model('Project', projectSchema)
