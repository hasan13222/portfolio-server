import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { personalDetailsServies } from "./about.service";

const addPersonalDetails = catchAsync(async (req: Request, res: Response) => {
  const result = await personalDetailsServies.addPersonalDetailsIntoDb(req.body);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "PersonalDetails Added successfully",
    data: result,
  });
});

const getPersonalDetails = catchAsync(async (req: Request, res: Response) => {
  const result = await personalDetailsServies.getPersonalDetailsFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "PersonalDetails Retrieved successfully",
    data: result,
  });
});
export const personalDetailsController = {
  addPersonalDetails,
  getPersonalDetails,
};
