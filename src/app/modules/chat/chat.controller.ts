import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { chatServices } from "./chat.service";
import { chatRequestSchema } from "./chat.validation";

const ask = catchAsync(async (req: Request, res: Response) => {
  const { messages } = chatRequestSchema.parse(req.body);
  console.log("messages", messages)
  const data = await chatServices.answer(messages);
  sendResponse(res, { status: StatusCodes.OK, message: "OK", data });
});

export const chatController = { ask };
