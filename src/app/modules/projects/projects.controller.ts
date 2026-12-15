import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { projectServices } from "./projects.service";

const addProject = catchAsync(async (req: Request, res: Response) => {
  const result = await projectServices.addProjectIntoDb(req.body);
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Project Added successfully",
    data: result,
  });
});

const updateProject = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await projectServices.updateProjectIntoDb(id, req.body);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Project updated successfully",
    data: result,
  });
});

const deleteProject = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await projectServices.deleteProjectIntoDb(id,);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Project deleted successfully",
    data: result,
  });
});

const getProject = catchAsync(async (req: Request, res: Response) => {
  const result = await projectServices.getProjectFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Project Retrieved successfully",
    data: result,
  });
});

const getAllProjects = catchAsync(async (req: Request, res: Response) => {
  const result = await projectServices.getAllProjectsFromDb();
  sendResponse(res, {
    status: StatusCodes.CREATED,
    message: "Project Retrieved successfully",
    data: result,
  });
});

const reorderProjects = catchAsync(async (req: Request, res: Response) => {
  const result = await projectServices.reorderProjectsInDb(req.body.ids);
  sendResponse(res, {
    status: StatusCodes.OK,
    message: "Projects reordered successfully",
    data: result,
  });
});

export const projectController = {
  addProject,
  getProject,
  getAllProjects,
  reorderProjects,
  updateProject,
  deleteProject
};
