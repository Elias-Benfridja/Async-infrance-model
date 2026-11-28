import { Router } from "express";

export const experimentsRouter = Router();

experimentsRouter.get("/experiments/blocking", (_req, res) => {
    const start = Date.now();
    while (Date.now() - start < 2000) {
        // busy-wait: keeps the main thread occupied
    }
    res.json({ type: "blocking", elapsedMs: Date.now() - start });
});

experimentsRouter.get("/experiments/non-blocking", (_req, res) => {
    setTimeout(() => {
        res.json({ type: "non-blocking", waitedMs: 2000});
    }, 2000)
});