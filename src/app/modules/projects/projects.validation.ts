import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid project id");

export const reorderProjectsSchema = z.object({
  body: z.object({
    ids: z
      .array(objectId)
      .nonempty("ids must list every project")
      .refine((ids) => new Set(ids).size === ids.length, "ids must not repeat"),
  }),
});
