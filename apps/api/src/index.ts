import { app } from "./app";

export default {
  port: process.env.PORT ?? 8787,
  fetch: app.fetch,
};
