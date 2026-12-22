// Sets a new admin password in production without the password ever being
// printed, stored or passed on a command line (where shell history keeps it):
//   bun run admin:password
// It asks for the password, writes an UPDATE with only the hash to a temporary
// file outside the repo, and prints the wrangler command that applies it.
// seedAdmin.ts can't do this because it only reaches the local database.
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { hashPassword } from "../utils/password";

// Reads one line with echo turned off, so the password never shows on screen.
async function askHidden(question: string): Promise<string> {
  const { stdin, stdout } = process;
  if (!stdin.isTTY) throw new Error("Run this directly in a terminal; the password can't be piped in.");
  // Echo goes off before the question appears, so not even fast typing shows.
  stdin.setRawMode(true);
  stdout.write(question);
  stdin.setEncoding("utf8");
  stdin.resume();
  try {
    return await new Promise<string>((resolve, reject) => {
      let value = "";
      const onData = (chunk: string) => {
        for (const ch of chunk) {
          if (ch === "\r" || ch === "\n") {
            stdin.off("data", onData);
            resolve(value);
            return;
          }
          if (ch === "\u0003") {
            stdin.off("data", onData);
            reject(new Error("Cancelled."));
            return;
          }
          value = ch === "\u007f" ? value.slice(0, -1) : value + ch;
        }
      };
      stdin.on("data", onData);
    });
  } finally {
    stdin.setRawMode(false);
    stdin.pause();
    stdout.write("\n");
  }
}

async function run() {
  const email = z.string().email().parse(prompt("Admin email:")?.trim());
  const password = await askHidden("New password (hidden): ");
  if (password.length < 12) throw new Error("Use at least 12 characters.");
  if ((await askHidden("Repeat it: ")) !== password) throw new Error("The passwords don't match.");

  const dir = await mkdtemp(join(tmpdir(), "saidmurod-admin-"));
  const file = join(dir, "admin-password.sql");
  // UPDATE only: a mistyped email changes nothing instead of adding an admin.
  const sql = `UPDATE admin_users SET password_hash = '${await hashPassword(password)}' WHERE email = '${email.replaceAll("'", "''")}';\n`;
  await writeFile(file, sql, { mode: 0o600 });

  console.log(`\nApply it to production from apps/api, then delete the file:\n`);
  console.log(`  bunx wrangler d1 execute saidmurod --remote --file "${file}"`);
  console.log(`  rm -r "${dir}"\n`);
}

run()
  .then(() => process.exit(0))
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
