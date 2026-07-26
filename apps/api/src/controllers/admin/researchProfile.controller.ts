import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getResearchProfileAdmin, updateResearchProfile, type ResearchProfilePatch } from "../../services/researchProfile.service";

export async function getAdminResearchProfile(c: Context) {
  const profile = await getResearchProfileAdmin();
  if (!profile) {
    throw new HTTPException(404, { message: "Research profile not set up yet" });
  }
  return c.json({ data: profile });
}

export async function patchResearchProfile(c: Context) {
  const body = c.req.valid("json" as never) as ResearchProfilePatch;
  const updated = await updateResearchProfile(body);
  return c.json({ data: updated });
}
