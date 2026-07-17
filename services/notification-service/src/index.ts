import "dotenv/config";
import { connectConsumer, consumer } from "./kafka/consumer.js";
import { topics } from "./kafka/topics.js";
import { eventHandler } from "./utils/eventHandler.js";

async function startServer() {
  try {
    console.log("Notification Service is running");
    consumer.on("consumer.connect", () =>
      console.log("Connected to Kafka Server"),
    );

    await connectConsumer();

    await consumer.subscribe({
      topic: topics.NOTIFICATIONS,
      fromBeginning: false,
    });

    await consumer.run({
      eachMessage: async ({ message }) => {
        try {
          const event = JSON.parse(message.value!.toString());
          await eventHandler(event);
        } catch (error) {
          console.log("Event consumption failed");
        }
      },
    });
  } catch (error) {
    console.error("Kafka consumer failed", error);
    await consumer.disconnect();
    process.exit(1);
  }
}

startServer();
