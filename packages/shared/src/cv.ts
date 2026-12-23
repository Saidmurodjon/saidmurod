// The uploaded CV as /api/cv describes it; the endpoint answers null when there is none.
export interface CvInfo {
  size: number;
  uploadedAt: string;
}

/** What the owner allowed: "view" shows the CV on the site, "download" also lets the PDF be saved. */
export type CvAccess = "view" | "download";

/** Outcome of opening an emailed CV link: too many devices is told apart, asking again fixes it. */
export type CvOpenResult = CvAccess | "invalid" | "too_many_devices";

/** A link that still works, as the admin panel lists it. */
export interface CvLinkInfo {
  messageId: number;
  access: CvAccess;
  devices: number;
  expiresAt: string;
}
