import "dotenv/config";
import { createInterface } from "node:readline";
import { Client } from "pg";
import { hashPassword } from "../lib/auth/password.ts";

const rl = createInterface({ input: process.stdin, output: process.stdout });

// Antrean baris input — question() bawaan readline bisa kehilangan
// baris yang datang berurutan cepat (mis. input di-pipe).
const lineBuffer: string[] = [];
const lineWaiters: Array<(line: string) => void> = [];
rl.on("line", (line) => {
  const waiter = lineWaiters.shift();
  if (waiter) waiter(line);
  else lineBuffer.push(line);
});

function nextLine(): Promise<string> {
  const buffered = lineBuffer.shift();
  if (buffered !== undefined) return Promise.resolve(buffered);
  return new Promise((resolve) => lineWaiters.push(resolve));
}

// Muted echo untuk input password (hanya berfungsi di TTY).
let stdoutMuted = false;
type ReadlineInternals = {
  _writeToOutput: (s: string) => void;
};
const rli = rl as unknown as ReadlineInternals;
const originalWrite = rli._writeToOutput.bind(rl);
rli._writeToOutput = (s: string) => {
  if (stdoutMuted) process.stdout.write("*");
  else originalWrite(s);
};

function ask(question: string): Promise<string> {
  process.stdout.write(question);
  return nextLine().then((line) => line.trim());
}

function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  stdoutMuted = true;
  return nextLine().then((line) => {
    stdoutMuted = false;
    process.stdout.write("\n");
    return line;
  });
}

async function main() {
  const email = await ask("Email admin: ");
  if (!email) {
    console.error("Email wajib diisi.");
    process.exit(1);
  }

  const password = await askHidden("Password baru: ");
  const confirm = await askHidden("Ulangi password baru: ");

  if (password.length < 8) {
    console.error("Password minimal 8 karakter.");
    process.exit(1);
  }
  if (password !== confirm) {
    console.error("Konfirmasi password tidak cocok.");
    process.exit(1);
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const { rows } = await client.query<{ id: string; email: string }>(
    'SELECT id, email FROM "User" WHERE email = $1',
    [email],
  );

  if (rows.length === 0) {
    console.error(`User dengan email "${email}" tidak ditemukan.`);
    await client.end();
    process.exit(1);
  }

  await client.query(
    'UPDATE "User" SET password = $1, "updatedAt" = now() WHERE id = $2',
    [hashPassword(password), rows[0].id],
  );

  await client.end();
  console.log(`Password untuk ${rows[0].email} berhasil diperbarui.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => rl.close());
