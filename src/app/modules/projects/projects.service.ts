import { Project } from "./projects.model";

const addProjectIntoDb = async (payload: any) => {
  const result = await Project.create(payload);
  return result;
};

const updateProjectIntoDb = async (id: string, payload: any) => {
  const result = await Project.findByIdAndUpdate(id, payload);
  return result;
};

const deleteProjectIntoDb = async (id: string) => {
  const result = await Project.findByIdAndDelete(id);
  return result;
};

const getProjectFromDb = async () => {
  const result = await Project.find();
  return result;
};

export const projectServices = {
  addProjectIntoDb,
  updateProjectIntoDb,
  getProjectFromDb,
  deleteProjectIntoDb,
};
