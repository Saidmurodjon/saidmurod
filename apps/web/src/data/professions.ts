export type ProfessionKey = "developer" | "energyAudit" | "researcher" | "dataScience";

export const PROFESSION_SLUGS: Record<ProfessionKey, string> = {
  developer: "developer",
  energyAudit: "energy-audit",
  researcher: "researcher",
  dataScience: "data-science",
};

export const PROFESSION_ORDER: ProfessionKey[] = ["developer", "energyAudit", "researcher", "dataScience"];
