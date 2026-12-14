import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { skillServices } from "./skills.service";

const addSkill = catchAsync(async (req: Request, res: Response) => {
  const result = await skillServices.addSkillIntoDb(req.body);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Skill Added successfully",
    data: result,
  });
});

const updateSkill = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await skillServices.updateSkillIntoDb(id, req.body);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Skill updated successfully",
    data: result,
  });
});

const deleteSkill = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await skillServices.deleteSkillIntoDb(id);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Skill deleted successfully",
    data: result,
  });
});

const getSkill = catchAsync(async (req: Request, res: Response) => {
  const result = await skillServices.getSkillFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Skill Retrieved successfully",
    data: result,
  });
});
export const skillController = {
  addSkill,
  getSkill,
  updateSkill,
  deleteSkill
};
