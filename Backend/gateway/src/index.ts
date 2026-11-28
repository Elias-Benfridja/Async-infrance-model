import { app } from "./app.js";
import { env } from "./config.js";
import { logger } from "./shared/logger.js";

const server = app.listen(env.PORT, () => {
    logger.info("server started", { port: env.PORT })
})

const SHUTDOWN_TIMEOUT_MS = 10_000;
let shuttingDown = false;

function shutdown(signal: NodeJS.Signals): void {
    if (shuttingDown) {
        return;
    }
    shuttingDown = true;
    logger.info("shutdown started", { signal });

    const forceExit = setTimeout(() => {
        logger.error("shutdown timed out, forcing exit", {
            timeoutMs: SHUTDOWN_TIMEOUT_MS,
        });
        process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExit.unref();

    server.close((err) => {
        if (err) {
            logger.error("error while closing server", { error: err.message });
            process.exitCode = 1;
            return;
        }
        logger.info("server closed");
    });
}

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});
process.on("SIGINT", () => {
  shutdown("SIGINT");
});