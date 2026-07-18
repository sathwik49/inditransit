import { eq, inArray } from "drizzle-orm";
import { db } from "../config/db.js";
import { outboxEvents } from "../db/schema.js";
import { logger } from "../utils/logger.js";
import { producer } from "../kafka/producer/producer.js";

const OUTBOX_EVENTS_BATCH_SIZE = 50;
const OUTBOX_POLL_INTERVAL_MS = 200;
let isOutBoxWorkerRunning = true;

export const startOutBoxRelayWorker = async () => {
  logger.info("OutBox Relay Worker Started");
  while (isOutBoxWorkerRunning) {
    try {
      const processedEvents = await pollAndPublish();
      if (processedEvents === 0) {
        new Promise((resolve) => setTimeout(resolve, OUTBOX_POLL_INTERVAL_MS));
      }
    } catch (error) {
      logger.info("Error in Outbox-worker: " + error);
      new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  logger.info("OutBox Relay Worker Stopped");
};

export const pollAndPublish = async () => {
  return await db.transaction(async (tx) => {
    const pendingEvents = await tx
      .select()
      .from(outboxEvents)
      .where(eq(outboxEvents.processed, false))
      .orderBy(outboxEvents.createdAt)
      .limit(OUTBOX_EVENTS_BATCH_SIZE)
      .for("update", { skipLocked: true });

    if (pendingEvents.length === 0) return 0;

    const messagesByTopic: Record<string, any[]> = {};
    for (const event of pendingEvents) {
      if (!messagesByTopic[event.topic]) messagesByTopic[event.topic] = [];

      messagesByTopic[event.topic].push({
        key: event.aggregateId,
        value:
          typeof event.payload === "string"
            ? event.payload
            : JSON.stringify(event.payload),
      });
    }

    for (const [topic, messages] of Object.entries(messagesByTopic)) {
      await producer.send({ topic, messages });
    }

    const eventIds = pendingEvents.map((e) => e.id);
    await tx
      .update(outboxEvents)
      .set({ processed: true })
      .where(inArray(outboxEvents.id, eventIds));

    return eventIds.length;
  });
};

export const stopOutboxRelay = () => {
  isOutBoxWorkerRunning = false;
};
