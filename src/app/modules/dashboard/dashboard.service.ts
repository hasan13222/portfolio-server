import { Summary } from "./dashboard.model";

const addSummaryIntoDb = async (payload: any) => {
  const isSummaryAdded = await Summary.find();
  if (isSummaryAdded.length > 0) {
    const result = await Summary.findByIdAndUpdate(
      isSummaryAdded[0]._id,
      payload
    );
    return result;
  } else {
    const result = await Summary.create(payload);
    return result;
  }
};

const getSummaryFromDb = async () => {
    const result = await Summary.find();
    return result[0];
}

export const dashboardServies = {
  addSummaryIntoDb,
  getSummaryFromDb
};
