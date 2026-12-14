import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { experienceServices } from "./experience.service";

const addExperience = catchAsync(async (req: Request, res: Response) => {
  const result = await experienceServices.addExperienceIntoDb(req.body);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Experience Added successfully",
    data: result,
  });
});

const updateExperience = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await experienceServices.updateExperienceIntoDb(id, req.body);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Experience updated successfully",
    data: result,
  });
});

const deleteExperience = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await experienceServices.deleteExperienceIntoDb(id);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Experience deleted successfully",
    data: result,
  });
});

const getExperience = catchAsync(async (req: Request, res: Response) => {
  const result = await experienceServices.getExperienceFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Experience Retrieved successfully",
    data: result,
  });
});
export const experienceController = {
  addExperience,
  getExperience,
  updateExperience,
  deleteExperience
};
