import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/health", (req,res) => {
    res.json({status: "ok",message: "Call went through", uptime: process.uptime()})
})