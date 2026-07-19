import { config } from "../../config/config.js";
import {
  eventHandler,
  registerEventHandlers,
} from "../../utils/eventHandler.js";
import { logger } from "../../utils/logger.js";
import { TOPICS } from "../index.js";
import kafka from "../kafka.js";

export const consumer = kafka.consumer({
  groupId: config.KAFKA_CONSUMER_GROUP_ID,
});

export const connectConsumer = async () => {
  try {
    await consumer.connect();
    logger.info("Consumer Connected to Kafka Server");
  } catch (error) {
    logger.info("Consumer:Error connecting to kafka sever: " + error);
    throw error;
  }
};

export const disconnectConsumer = async () => {
  await consumer.disconnect();
  logger.info("Consumer Disconnected from Kafka server");
};

export const startUserServiceConsumer = async () => {
  await connectConsumer();
  await consumer.subscribe({ topic: TOPICS.USER, fromBeginning: false });
  logger.info("Consumer loop started");
  registerEventHandlers();

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        const key = message.key?.toString();
        const event = JSON.parse(message.value!.toString());
        await eventHandler(event);
      } catch (error) {
        console.log(`Failed to process event of topic-${topic}}` + error);
        // Add DLQ
      }
    },
  });
};
