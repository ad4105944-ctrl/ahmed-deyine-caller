import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ===== SHOPS ROUTES =====
  shops: router({
    list: protectedProcedure.query(({ ctx }) => {
      return db.getUserShops(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(255),
          description: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createShop({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(255).optional(),
          description: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateShop(input.id, {
          name: input.name,
          description: input.description,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => {
        return db.deleteShop(input.id);
      }),
  }),

  // ===== PAYMENTS ROUTES =====
  payments: router({
    list: protectedProcedure.query(({ ctx }) => {
      return db.getUserPayments(ctx.user.id);
    }),

    search: protectedProcedure
      .input(z.object({ query: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const paymentsList = await db.getUserPayments(ctx.user.id);
        if (paymentsList.length === 0) return [];

        const { invokeLLM } = await import("./_core/llm");
        
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are a financial assistant. Given a list of transactions and a user query, identify which transactions match the query based on their description or amount. Return ONLY a JSON array of matching transaction IDs. Example: [1, 4, 7]"
            },
            {
              role: "user",
              content: `Query: "${input.query}"\n\nTransactions:\n${paymentsList.map(p => `ID: ${p.id}, Amount: ${p.amount}, Date: ${p.transactionDate}, Description: ${p.itemsDescription || 'N/A'}`).join('\n')}`
            }
          ],
          response_format: { type: "json_object" as any }
        });

        try {
          const content = response.choices[0].message.content;
          const contentStr = typeof content === "string" ? content : JSON.stringify(content);
          const parsed = JSON.parse(contentStr);
          const matchingIds = Array.isArray(parsed) ? parsed : (parsed.matchingIds || parsed.ids || []);
          return paymentsList.filter(p => matchingIds.includes(p.id));
        } catch (error) {
          console.error("Failed to parse Gemini search response:", error);
          // Fallback to simple text search
          return paymentsList.filter(p => 
            p.itemsDescription?.toLowerCase().includes(input.query.toLowerCase()) ||
            p.amount.includes(input.query)
          );
        }
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getPaymentById(input.id);
      }),

    listByDateRange: protectedProcedure
      .input(
        z.object({
          startDate: z.string(),
          endDate: z.string(),
        })
      )
      .query(({ ctx, input }) => {
        return db.getPaymentsByDateRange(ctx.user.id, input.startDate, input.endDate);
      }),

    listByShop: protectedProcedure
      .input(z.object({ shopId: z.number() }))
      .query(({ ctx, input }) => {
        return db.getPaymentsByShop(ctx.user.id, input.shopId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          amount: z.string(),
          transactionDate: z.string(),
          transactionTime: z.string().optional(),
          itemsDescription: z.string().optional(),
          imageUri: z.string().optional(),
          shopId: z.number().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createPayment({
          userId: ctx.user.id,
          amount: input.amount,
          transactionDate: input.transactionDate,
          transactionTime: input.transactionTime,
          itemsDescription: input.itemsDescription,
          imageUri: input.imageUri,
          shopId: input.shopId,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          amount: z.string().optional(),
          transactionDate: z.string().optional(),
          transactionTime: z.string().optional(),
          itemsDescription: z.string().optional(),
          shopId: z.number().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updatePayment(input.id, {
          amount: input.amount,
          transactionDate: input.transactionDate,
          transactionTime: input.transactionTime,
          itemsDescription: input.itemsDescription,
          shopId: input.shopId,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => {
        return db.deletePayment(input.id);
      }),
  }),

  // ===== STATISTICS ROUTES =====
  statistics: router({
    getTotalAmount: protectedProcedure
      .input(
        z.object({
          startDate: z.string().optional(),
          endDate: z.string().optional(),
        })
      )
      .query(({ ctx, input }) => {
        return db.getTotalAmount(ctx.user.id, input.startDate, input.endDate);
      }),

    getPaymentCount: protectedProcedure
      .input(
        z.object({
          startDate: z.string().optional(),
          endDate: z.string().optional(),
        })
      )
      .query(({ ctx, input }) => {
        return db.getPaymentCount(ctx.user.id, input.startDate, input.endDate);
      }),
  }),
});

// OCR analysis route (added separately due to complexity)
export const ocrRouter = router({
  analyzeReceipt: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // OCR analysis with Gemini is now handled on the client side
      // This endpoint is kept for future server-side processing if needed
      return {
        success: true,
        data: {
          amount: "0.00",
          date: new Date().toISOString().split("T")[0],
          time: new Date().toTimeString().split(" ")[0],
          transactionId: "",
        },
      };
    }),
});

export type AppRouter = typeof appRouter;
