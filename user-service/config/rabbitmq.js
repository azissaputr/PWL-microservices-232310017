const amqp = require("amqplib");

class RabbitMQService {
  constructor() {
    this.connection = null;
    this.channel = null;
  }

  async connect() {
    try {
      this.connection = await amqp.connect(
        process.env.RABBITMQ_URL || "amqp://localhost"
      );
      this.channel = await this.connection.createChannel();
      console.log("Connected to RabbitMQ");
      return true;
    } catch (error) {
      console.error("Failed to connect to RabbitMQ:", error);
      return false;
    }
  }

  async consumeFromQueue(queueName, callback) {
    try {
      if (!this.channel) {
        await this.connect();
      }

      await this.channel.assertQueue(queueName, { durable: true });

      console.log(`Waiting for messages in queue: ${queueName}`);

      this.channel.consume(
        queueName,
        (msg) => {
          if (msg !== null) {
            const content = JSON.parse(msg.content.toString());
            console.log(`Message received from queue ${queueName}:`, content);
            callback(content);
            this.channel.ack(msg);
          }
        },
        { noAck: false }
      );
    } catch (error) {
      console.error("Error consuming from queue:", error);
    }
  }

  async close() {
    try {
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
      console.log("RabbitMQ connection closed");
    } catch (error) {
      console.error("Error closing RabbitMQ connection:", error);
    }
  }
}

module.exports = new RabbitMQService();
