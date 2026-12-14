import { Experience } from "./experience.model";


const addExperienceIntoDb = async (payload: any) => {
  const result = await Experience.create(payload);
  return result;
};

const updateExperienceIntoDb = async (id:string, payload: any) => {
  const result = await Experience.findByIdAndUpdate(id, payload);
  return result;
};

const deleteExperienceIntoDb = async (id:string) => {
  const result = await Experience.findByIdAndDelete(id);
  return result;
};

const getExperienceFromDb = async () => {
    const result = await Experience.find();
    return result;
}

export const experienceServices = {
  addExperienceIntoDb,
  updateExperienceIntoDb,
  getExperienceFromDb,
  deleteExperienceIntoDb
};
