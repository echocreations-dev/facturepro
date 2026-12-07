import { config } from "dotenv";

// Imported first by the server entry so variables exist before other modules read them.
// dotenv keeps the first value it finds, so local overrides win over `.env`.
config({ path: [".env.development.local", ".env.local", ".env"], quiet: true });
