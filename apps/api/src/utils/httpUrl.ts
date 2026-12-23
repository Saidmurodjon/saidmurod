import { z } from "zod";

// For addresses the site shows as links or images. zod's own url() also accepts
// "javascript:…", which would run as a script when a visitor clicks the link.
export const httpUrl = z
  .string()
  .url()
  .regex(/^https?:\/\//i, "must start with http:// or https://");
