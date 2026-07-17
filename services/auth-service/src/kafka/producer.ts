import kafka from "../config/kafka.js";

const producer = kafka.producer({});

export const connectProducer = async () => {
  await producer.connect();
};

export default producer;
