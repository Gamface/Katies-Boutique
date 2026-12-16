// Creates a new blog-agent API key. Prints the raw key once (give it to the agent)
// and the SQL to store only its sha256 hash in Supabase.
// Usage: node scripts/create-agent-key.mjs "Blog writer agent"
import { createHash, randomBytes } from "node:crypto";

const name = process.argv[2] || "Blog agent";
const raw = `kb_agent_${randomBytes(24).toString("base64url")}`;
const hash = createHash("sha256").update(raw).digest("hex");
console.log(`Raw key (shown once, store it in the agent's secrets):\n  ${raw}\n`);
console.log(`Run in the Supabase SQL editor:\n  insert into public.agent_api_keys (name, key_hash) values ('${name.replace(/'/g, "''")}', '${hash}');`);
