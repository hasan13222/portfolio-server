import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { contactServices } from "./contact.service";
import { contactMessageSchema } from "./contact.validation";

const submitContactMessage = catchAsync(async (req: Request, res: Response) => {
  const payload = contactMessageSchema.parse(req.body);

  // A filled honeypot is a bot: answer as if it worked, so it learns nothing, and store or send nothing.
  if (payload.website) {
    sendResponse(res, { status: StatusCodes.CREATED, message: "Message sent", data: {} });
    return;
  }

  const saved = await contactServices.submitContactMessage(payload);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Message sent",
    data: { id: saved._id },
  });
});

export const contactController = { submitContactMessage };
