import { Injectable } from "@nestjs/common";
import { AnyStateAggregate, IAggregateEventPublisher } from "ddd-node";
import { InjectRef } from "nestjs-tools";
import { Model } from "sequelize-typescript";
import {
  DomainPersistenceUnit,
  IDomainPersistenceMapper,
} from "../domain-persistence-unit";
import { SequelizeModelUpdater, TransactionResolver } from "../sequelize-utils";
import { DefaultDomainEventPublisher } from "./default";
import { SequelizeRepoModule } from "./sequelize-repo.module";
import { SavingOperation } from "./types";

export type SequelizeRepoOptions<
  TDomain extends AnyStateAggregate = AnyStateAggregate,
  TPersistence extends Model = Model
> = {
  mapper: IDomainPersistenceMapper<TDomain, TPersistence>;
  transactionResolver?: TransactionResolver;
  domainEventPublisher?: IAggregateEventPublisher<SavingOperation[]>;
};

@Injectable()
export class SequelizeRepoService<
  TDomain extends AnyStateAggregate,
  TPersistence extends Model
> {
  private mapper: IDomainPersistenceMapper<TDomain, TPersistence>;
  private domainEventPublisher: IAggregateEventPublisher<SavingOperation[]>;
  private transactionResolver?: TransactionResolver;

  constructor(
    @InjectRef(() => SequelizeRepoModule.OPTIONS)
    protected options: SequelizeRepoOptions<TDomain, TPersistence>
  ) {
    this.mapper = options.mapper;
    this.domainEventPublisher =
      options.domainEventPublisher ?? new DefaultDomainEventPublisher();
    this.transactionResolver = options.transactionResolver;
  }

  newDPU() {
    return new DomainPersistenceUnit(this.mapper);
  }

  generateSavingOperations(instance: TDomain) {
    const id = instance.id();
    const operations: (() => Promise<any>)[] = [];

    let dpu = DomainPersistenceUnit.of(instance);

    const updater = new SequelizeModelUpdater(this.transactionResolver?.());

    if (!dpu) {
      dpu = new DomainPersistenceUnit(this.mapper).fromDomainModel(
        id,
        instance
      );

      operations.push(...updater.update(dpu.persistenceModel()));
    } else {
      operations.push(
        ...updater.update(
          dpu.persistenceModel(), // old persistence model
          dpu.derivePersistenceModel() // new persistence model
        )
      );
    }

    const eventSavingOperations = instance.publishEvents(
      this.domainEventPublisher
    );

    operations.push(...eventSavingOperations);

    return operations;
  }

  async save(instances: TDomain | TDomain[]) {
    instances = Array.isArray(instances) ? instances : [instances];

    const operations = instances
      .map((instance) => this.generateSavingOperations(instance))
      .flat();

    await Promise.all(operations.map((operation) => operation()));
  }
}
