import { StatusCodes } from "http-status-codes";
import AppError from "../../errors/AppError";
import { Project } from "./projects.model";

const SORT = { order: 1, _id: 1 } as const;

const addProjectIntoDb = async (payload: any) => {
  // New projects go to the end of the list unless the caller sets an order.
  if (payload?.order === undefined) {
    const last = await Project.findOne().sort({ order: -1 }).select("order").lean();
    payload = { ...payload, order: last ? (last.order ?? 0) + 1 : 0 };
  }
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

/** Public list: active projects only, in display order. */
const getProjectFromDb = async () => {
  const result = await Project.find({ isActive: { $ne: false } }).sort(SORT);
  return result;
};

/** Dashboard list: every project, hidden ones included, in display order. */
const getAllProjectsFromDb = async () => {
  const result = await Project.find().sort(SORT);
  return result;
};

/** `ids` must name every project exactly once; each gets its index as its order. */
const reorderProjectsInDb = async (ids: string[]) => {
  const existing = await Project.find().select("_id").lean();
  const known = new Set(existing.map((p) => String(p._id)));
  if (ids.length !== known.size || !ids.every((id) => known.has(id))) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      "ids must list every project exactly once",
    );
  }

  await Project.bulkWrite(
    ids.map((id, index) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order: index } } },
    })),
  );
  return getAllProjectsFromDb();
};

export const projectServices = {
  addProjectIntoDb,
  updateProjectIntoDb,
  getProjectFromDb,
  getAllProjectsFromDb,
  reorderProjectsInDb,
  deleteProjectIntoDb,
};
