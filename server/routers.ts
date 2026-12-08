import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { readWorkspace, writeWorkspace } from "./db";
import { TRPCError } from "@trpc/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { ENV } from "./_core/env";

/**
 * The workspace is read-only for visitors: overwriting it requires the key
 * configured in WORKSPACE_SAVE_KEY. When the key is absent, writes are refused
 * (fail closed) instead of silently staying open to everyone.
 */
function assertSaveKey(provided: string) {
  const expected = ENV.workspaceSaveKey;
  if (!expected) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "الحفظ معطّل: لم يتم إعداد مفتاح الحفظ (WORKSPACE_SAVE_KEY) على الخادم.",
    });
  }
  const given = Buffer.from(provided);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "مفتاح الحفظ غير صحيح." });
  }
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  workspace: router({
    load: publicProcedure.query(async () => {
      let saved: string | null;
      try {
        saved = await readWorkspace();
      } catch (error) {
        const cause = (error as { cause?: { message?: string } }).cause;
        console.error("workspace.load failed", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Lecture impossible : ${cause?.message ?? (error as Error).message}`,
        });
      }
      if (!saved) return null;
      try { return JSON.parse(saved) as unknown; }
      catch { throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "تعذر قراءة بيانات مساحة العمل." }); }
    }),
    save: publicProcedure
      .input(z.object({ key: z.string().min(1).max(200), data: z.string().max(2_000_000) }))
      .mutation(async ({ input }) => {
        assertSaveKey(input.key);
        try {
          const parsed = JSON.parse(input.data);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid object");
        } catch { throw new TRPCError({ code: "BAD_REQUEST", message: "بيانات الحفظ غير صالحة." }); }
        await writeWorkspace(input.data);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
