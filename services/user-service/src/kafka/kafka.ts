import { Kafka } from "kafkajs";
import { config } from "../config/config.js";

const kafka = new Kafka({
  clientId: config.KAFKA_CLIENT_ID,
  brokers: config.KAFKA_BROKERS.split(","),
});

export default kafka;
