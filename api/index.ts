// TEMPORARY diagnostic entry — replaced as soon as the bootstrap error is known.
import type { Express } from "express";

let appPromise: Promise<Express> | null = null;

export default async function handler(req: any, res: any) {
  try {
    if (!appPromise) appPromise = import("../server/app").then(m => m.createApp());
    const app = await appPromise;
    return app(req, res);
  } catch (error: any) {
    console.error("API bootstrap failed", error);
    res.status(500).json({
      message: String(error?.message ?? error),
      code: String(error?.code ?? ""),
      stack: String(error?.stack ?? "").split("\n").slice(0, 8),
    });
  }
}
