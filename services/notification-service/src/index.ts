import "dotenv/config";
import {
  connectConsumer,
  consumer,
  disconnectConsumer,
} from "./kafka/consumer/consumer.js";
import { TOPICS } from "./kafka/index.js";
import { eventHandler, registerEventHandlers } from "./utils/eventHandler.js";

async function startServer() {
  try {
    await connectConsumer();
    await consumer.subscribe({
      topic: TOPICS.NOTIFICATION,
      fromBeginning: false,
    });
    console.log("Consumer loop started");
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
  } catch (error) {
    console.log("Error in consumer: " + error);
    await disconnectConsumer();
    process.exit(1);
  }
}

startServer();
