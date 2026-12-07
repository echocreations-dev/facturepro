// Vercel serverless entry: files inside `api/` are detected at build time, so
// this file must stay committed. A prebuilt `api/index.js` written by the build
// command is never picked up as a Function.
// The Express app is callable as the default handler (req, res, next).
import { createApp } from "../server/app";

export default createApp();
