// The uploaded CV as /api/cv describes it; the endpoint answers null when there is none.
export interface CvInfo {
  size: number;
  uploadedAt: string;
}

/** What the owner allowed when answering a request; null means the visitor has to ask first. */
export type CvAccess = "view" | "download" | null;

export interface CvStatus extends CvInfo {
  access: CvAccess;
}
