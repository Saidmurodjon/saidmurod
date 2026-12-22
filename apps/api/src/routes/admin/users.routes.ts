import { Hono } from "hono";
import { listVisitorAccounts } from "../../controllers/admin/users.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

export const adminUsersRoutes = new Hono().use("*", requireAdminAuth).get("/", listVisitorAccounts);
