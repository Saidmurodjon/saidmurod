import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  listAllContactChannels,
  postContactChannel,
  patchContactChannel,
  removeContactChannel,
} from "../../controllers/admin/contactChannels.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const createSchema = z.object({
  iconKey: z.string().min(1),
  group: z.enum(["direct", "social"]).default("direct"),
  value: z.string().min(1),
  href: z.string().min(1),
  status: z.enum(["draft", "published"]).default("draft"),
  sortOrder: z.number().int().default(0),
});

const patchSchema = z.object({
  iconKey: z.string().min(1).optional(),
  group: z.enum(["direct", "social"]).optional(),
  value: z.string().min(1).optional(),
  href: z.string().min(1).optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
});

export const adminContactChannelsRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllContactChannels)
  .post("/", zValidator("json", createSchema), postContactChannel)
  .patch("/:id", zValidator("json", patchSchema), patchContactChannel)
  .delete("/:id", removeContactChannel);
