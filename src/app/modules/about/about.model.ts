import { model, Schema } from "mongoose";


const personalDeatailsSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
        },
        picture: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        birthDate: {
            type: Date,
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
        },
        phone: {
            type: String,
            required: true,
        },
        nationality: {
            type: String,
            required: true,
        },
        study: {
            type: String,
            required: true,
        },
        degree: {
            type: String,
            required: true,
        },
        interest: {
            type: String,
            required: true,
        },
        freelance: {
            type: String,
            required: true,
        },
    }
)

export const PersonalDetails = model('PersonalDetails', personalDeatailsSchema)