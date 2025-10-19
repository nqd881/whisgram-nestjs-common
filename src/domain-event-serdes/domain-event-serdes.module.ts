import { Module } from "@nestjs/common";
import { DomainModule } from "../domain";
import { DomainEventDeserializer } from "./domain-event-deserializer";
import { DomainEventSerializer } from "./domain-event-serializer";
import { Domain, DomainName } from "ddd-node";

export type DomainEventSerdesModuleOptions = {
  domain?: DomainName | Domain;
};

@Module({
  providers: [DomainEventSerializer, DomainEventDeserializer],
  exports: [DomainEventSerializer, DomainEventDeserializer],
})
export class DomainEventSerdesModule {
  static forRoot(options?: DomainEventSerdesModuleOptions) {
    const { domain } = options ?? {};

    return {
      module: DomainEventSerdesModule,
      imports: [DomainModule.forDomain(domain)],
    };
  }
}
