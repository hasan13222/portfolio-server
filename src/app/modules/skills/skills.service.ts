import { Skill } from "./skills.model";


const addSkillIntoDb = async (payload: any) => {
  const result = await Skill.create(payload);
  return result;
};

const updateSkillIntoDb = async (id:string, payload: any) => {
  const result = await Skill.findByIdAndUpdate(id, payload);
  return result;
};

const deleteSkillIntoDb = async (id:string, ) => {
  const result = await Skill.findByIdAndDelete(id,);
  return result;
};

const getSkillFromDb = async () => {
    const result = await Skill.find();
    return result;
}

export const skillServices = {
  addSkillIntoDb,
  updateSkillIntoDb,
  getSkillFromDb,
  deleteSkillIntoDb
};
