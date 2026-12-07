import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { readWorkspace, writeWorkspace } from "./db";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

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
      const saved = await readWorkspace();
      if (!saved) return null;
      try { return JSON.parse(saved) as unknown; }
      catch { throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "تعذر قراءة بيانات مساحة العمل." }); }
    }),
    save: publicProcedure.input(z.string().max(2_000_000)).mutation(async ({ input }) => {
      try {
        const parsed = JSON.parse(input);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid object");
      } catch { throw new TRPCError({ code: "BAD_REQUEST", message: "بيانات الحفظ غير صالحة." }); }
      await writeWorkspace(input);
      return { success: true };
    }),
  }),
});

export type AppRouter = typeof appRouter;
