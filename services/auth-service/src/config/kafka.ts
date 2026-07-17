import { Kafka } from "kafkajs";
import { config } from "./config.js";

const kafka = new Kafka({
  clientId: config.KAFKA_CLIENT_ID,
  brokers: config.KAFKA_BROKER_URL.split(","),
});

export default kafka;
