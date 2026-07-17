import { config } from "../config/config.js";
import kafkaClient from "../config/kafka.js";

export const consumer = kafkaClient.consumer({
  groupId: config.KAFKA_GROUP_ID,
});

export const connectConsumer = async () => {
  await consumer.connect();
};
