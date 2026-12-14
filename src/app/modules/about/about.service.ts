import { PersonalDetails } from "./about.model";


const addPersonalDetailsIntoDb = async (payload: any) => {
  const isPersonalDetailsAdded = await PersonalDetails.find();
  if (isPersonalDetailsAdded.length > 0) {
    const result = await PersonalDetails.findByIdAndUpdate(
      isPersonalDetailsAdded[0]._id,
      payload
    );
    return result;
  } else {
    const result = await PersonalDetails.create(payload);
    return result;
  }
};

const getPersonalDetailsFromDb = async () => {
    const result = await PersonalDetails.find();
    return result[0];
}

export const personalDetailsServies = {
  addPersonalDetailsIntoDb,
  getPersonalDetailsFromDb
};
