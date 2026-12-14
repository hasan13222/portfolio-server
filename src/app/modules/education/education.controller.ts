import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { educationServices } from "./education.service";

const addEducation = catchAsync(async (req: Request, res: Response) => {
  const result = await educationServices.addEducationIntoDb(req.body);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "EducationServices Added successfully",
    data: result,
  });
});

const updateEducation = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await educationServices.updateEducationIntoDb(id, req.body);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "EducationServices updated successfully",
    data: result,
  });
});

const deleteEducation = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await educationServices.deleteEducationIntoDb(id);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "EducationServices deleted successfully",
    data: result,
  });
});

const getEducation = catchAsync(async (req: Request, res: Response) => {
  const result = await educationServices.getEducationFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "EducationServices Retrieved successfully",
    data: result,
  });
});
export const educationController = {
  addEducation,
  getEducation,
  updateEducation,
  deleteEducation
};
