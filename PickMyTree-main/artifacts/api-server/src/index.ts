import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import app from "./app";
import { logger } from "./lib/logger";
import { reconcilePendingPayments } from "./lib/platform/adoption-orders";
import { escalateOverdueCases } from "./lib/platform/support";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const webRoot = fileURLToPath(new URL("../../pick-a-tree/dist/public/", import.meta.url));
const webIndex = fileURLToPath(new URL("../../pick-a-tree/dist/public/index.html", import.meta.url));

if (existsSync(webIndex)) {
  app.use(express.static(webRoot, { index: false }));
  app.get("/{*path}", (req, res, next) => {
    if (req.path.startsWith("/assets/") || req.path.startsWith("/cinema/") || !req.accepts("html")) {
      next();
      return;
    }
    res.sendFile(webIndex, { headers: { "Cache-Control": "no-cache" } });
  });
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  const reconciliation = setInterval(() => {
    void reconcilePendingPayments().catch(() => logger.warn({ event: "payment-reconciliation-delayed" }, "Payment reconciliation will retry"));
  }, 60_000);
  reconciliation.unref();
  const supportEscalation = setInterval(() => {
    void escalateOverdueCases().catch(() => logger.warn({ event: "support-escalation-delayed" }, "Support escalation will retry"));
  }, 60_000);
  supportEscalation.unref();
});
