// reservations/events/kafka.publisher.ts
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, Producer, logLevel } from 'kafkajs';

type ReservationCreatedEvent = {
  reservationId: string;
  productId: string;
  quantity: number;
  timestamp: string; // ISO
};

@Injectable()
export class KafkaPublisher implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('KafkaPublisher');

  private kafka!: Kafka;
  private producer!: Producer;

  private readonly clientId =
    process.env.KAFKA_CLIENT_ID ?? 'inventory-reservation-api';

  private readonly brokers = (process.env.KAFKA_BROKERS ?? 'kafka:9092')
    .split(',')
    .map((b) => b.trim());

  private readonly topic =
    process.env.KAFKA_TOPIC_RESERVATION_CREATED ?? 'reservation.created';

  async onModuleInit(): Promise<void> {
    this.kafka = new Kafka({
      clientId: this.clientId,
      brokers: this.brokers,
      logLevel: logLevel.ERROR,
      retry: {
        initialRetryTime: 300,
        retries: 8,
      },
    });

    this.producer = this.kafka.producer({
      idempotent: true,
      allowAutoTopicCreation: true,
    });

    await this.producer.connect();
    this.logger.log(
      `Kafka producer connected (clientId=${this.clientId}, brokers=${this.brokers.join(
        ', ',
      )})`,
    );

    try {
      const admin = this.kafka.admin();
      await admin.connect();
      await admin.createTopics({
        topics: [{ topic: this.topic, numPartitions: 3, replicationFactor: 1 }],
        validateOnly: false,
        waitForLeaders: true,
      });
      await admin.disconnect();
    } catch (e: any) {
      this.logger.debug(`Topic ensure skipped: ${e?.message ?? e}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      if (this.producer) await this.producer.disconnect();
      this.logger.log('Kafka producer disconnected');
    } catch (e: any) {
      this.logger.error(`Kafka producer disconnect error: ${e?.message ?? e}`);
    }
  }

  async publishReservationCreated(evt: ReservationCreatedEvent): Promise<void> {
    const key = evt.reservationId;

    const headers = {
      'ce-type': 'reservation.created',
      'ce-specversion': '1.0',
      'content-type': 'application/json',
    };

    try {
      await this.producer.send({
        topic: this.topic,
        messages: [
          {
            key,
            value: JSON.stringify(evt),
            headers,
          },
        ],
        acks: -1,
      });

      this.logger.log(
        `[${this.topic}] published: ${JSON.stringify({
          key,
          ...evt,
        })}`,
      );
    } catch (e: any) {
      this.logger.error(
        `Kafka publish failed (${this.topic}): ${e?.message ?? e}`,
      );
      throw e;
    }
  }
}
