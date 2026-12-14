import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { dashboardServies } from "./dashboard.service";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";

const addSummary = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardServies.addSummaryIntoDb(req.body);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Summary Added successfully",
    data: result,
  });
});

const getSummary = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardServies.getSummaryFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Summary Retrieved successfully",
    data: result,
  });
});
export const dashboardController = {
  addSummary,
  getSummary,
};
