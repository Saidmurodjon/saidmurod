import type { Context } from "hono";
import { listUsers } from "../../services/admin/users.service";

export async function listVisitorAccounts(c: Context) {
  return c.json({ data: await listUsers() });
}
