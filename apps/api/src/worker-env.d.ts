// Types the Worker bindings declared in wrangler.toml, so `env.DB` from
// `cloudflare:workers` is a D1Database instead of an untyped property.
declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    BLOG_IMAGES: R2Bucket;
    PRIVATE_FILES: R2Bucket;
    BLOG_IMAGES_PUBLIC_URL: string;
  }
}
