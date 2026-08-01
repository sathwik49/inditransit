import { config } from "../../config/config.js";
import { kafka } from "../kafka.js";

export const consumer = kafka.consumer({
  groupId: config.KAFKA_GROUP_ID,
});

export const connectConsumer = async () => {
  try {
    await consumer.connect();
    console.log("Connected to Kafka Server");
  } catch (error) {
    console.log("Error connecting to kafka sever: " + error);
    throw error;
  }
};

export const disconnectConsumer = async () => {
  await consumer.disconnect();
  console.log("Disconnected from Kafka server");
};

// export const startUserServiceConsumer = async () => {
//   // await consumer.subscribe({ topic: TOPICS.USER, fromBeginning: false });
//   // logger.info("Consumer loop started");
//   // registerEventHandlers();

//   consumer.run({
//     eachMessage: async ({ topic, partition, message }) => {},
//   });
// };
