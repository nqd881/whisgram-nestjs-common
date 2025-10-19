import { DynamicModule, InjectionToken, Module } from "@nestjs/common";
import { Domain, DomainManager, DomainName } from "ddd-node";
import { ProviderToken } from "nestjs-tools";

@Module({})
export class DomainModule {
  @ProviderToken
  static DOMAIN: InjectionToken;

  static forDomain(domain?: DomainName | Domain): DynamicModule {
    return {
      module: DomainModule,
      providers: [
        {
          provide: DomainModule.DOMAIN,
          useFactory: () => {
            if (domain instanceof Domain) return domain;

            return DomainManager.instance().getDomain(domain);
          },
        },
      ],
      exports: [DomainModule.DOMAIN],
    };
  }
}
