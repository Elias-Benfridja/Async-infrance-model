import { closePool } from "../db/pool.js";
import { insertApiKey } from "../db/repository.js";
import { generateApiKey, hashApiKey } from "../features/auth/api-key.js";

const name = process.argv[2];
if (!name) {
    process.stderr.write('usage: tsx --env-file=.env src/scripts/create-api-key.ts <name>\n');
    process.exit(1);
}

const key = generateApiKey();
const id = await insertApiKey(name, hashApiKey(key));
process.stdout.write(`id:  ${id}\nkey: ${key}\n(shown once, only its hash is stored)\n`);
await closePool();