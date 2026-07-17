import { Kafka } from "kafkajs";
import { config } from "./config.js";

const kafkaClient = new Kafka({
  clientId: config.KAFKA_CLIENT_ID,
  brokers: config.KAFKA_BROKERS.split(","),
});

export default kafkaClient;
