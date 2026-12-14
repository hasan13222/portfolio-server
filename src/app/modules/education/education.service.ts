import { Education } from "./education.model";

const addEducationIntoDb = async (payload: any) => {
  const result = await Education.create(payload);
  return result;
};

const updateEducationIntoDb = async (id:string, payload: any) => {
  const result = await Education.findByIdAndUpdate(id, payload);
  return result;
};

const deleteEducationIntoDb = async (id:string) => {
  const result = await Education.findByIdAndDelete(id);
  return result;
};

const getEducationFromDb = async () => {
    const result = await Education.find();
    return result;
}

export const educationServices = {
  addEducationIntoDb,
  updateEducationIntoDb,
  getEducationFromDb,
  deleteEducationIntoDb
};
