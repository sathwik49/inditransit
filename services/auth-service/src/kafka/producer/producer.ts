import { generateRandomString } from "../../utils/index.js";
import { logger } from "../../utils/logger.js";
import { kafka } from "../kafka.js";

export const producer = kafka.producer({
  idempotent: true,
  maxInFlightRequests: 1,
  retry: {
    retries: 3,
  },
});

export const connectKafkaProducer = async () => {
  try {
    await producer.connect();
    logger.info("Connected to Kafka Server");
  } catch (error) {
    logger.error("Failed to connect to kafka" + error);
    throw error;
  }
};

export const disconnectKafkaProducer = async () => {
  await producer.disconnect();
  logger.info("Disconnected from Kafka server");
};

export const sendKafkaEvent = async (
  topic: string,
  key: any,
  payload: unknown,
) => {
  try {
    await producer.send({
      topic: topic,
      messages: [
        {
          key: String(key) || `${topic}-${Date.now()}`,
          value: JSON.stringify(payload),
        },
      ],
    });
  } catch (error) {
    logger.error(`Failed to send event to topic:${topic} ` + error);
    throw error;
  }
};
