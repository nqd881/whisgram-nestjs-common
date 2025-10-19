import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { clone } from "lodash";
import { InjectRef } from "nestjs-tools";
import { CreationAttributes } from "sequelize";
import { SerializedDomainEvent } from "../domain-event-serdes";
import { IEventRepo } from "../event-store";
import { TransactionResolver } from "../sequelize-utils";
import { DomainEventPM } from "./domain-event-persistence-model";
import { SequelizeDomainEventRepoModule } from "./sequelize-domain-event-repo.module";

export type SequelizeDomainEventRepoOptions = {
  transactionResolver?: TransactionResolver;
};

@Injectable()
export class SequelizeDomainEventRepo
  implements IEventRepo<SerializedDomainEvent>
{
  constructor(
    @InjectModel(DomainEventPM) private model: typeof DomainEventPM,
    @InjectRef(() => SequelizeDomainEventRepoModule.OPTIONS)
    private options: SequelizeDomainEventRepoOptions
  ) {}

  get transactionResolver() {
    return this.options.transactionResolver;
  }

  async save(
    serializedEvents: SerializedDomainEvent | SerializedDomainEvent[]
  ): Promise<any> {
    serializedEvents = Array.isArray(serializedEvents)
      ? serializedEvents
      : [serializedEvents];

    await this.model.bulkCreate(
      serializedEvents.map((serializedEvent) =>
        this.convertSerializedEventToCreationAttributes(serializedEvent)
      ),
      {
        transaction: this.transactionResolver?.(),
      }
    );
  }

  convertSerializedEventToCreationAttributes(
    serializedEvent: SerializedDomainEvent
  ): CreationAttributes<DomainEventPM> {
    const creationAttrs = clone(
      serializedEvent
    ) as any as CreationAttributes<DomainEventPM>;

    creationAttrs.occurredOn = new Date(Number(serializedEvent.occurredOn));

    return creationAttrs;
  }
}
