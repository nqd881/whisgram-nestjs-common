import {
  DynamicModule,
  InjectionToken,
  Module,
  ModuleMetadata,
} from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { ProviderToken } from "nestjs-tools";
import { DomainEventPM } from "./domain-event-persistence-model";
import {
  SequelizeDomainEventRepo,
  SequelizeDomainEventRepoOptions,
} from "./sequelize-domain-event-repo";

export type SequelizeDomainEventRepoModuleOptions =
  SequelizeDomainEventRepoOptions;

export type SequelizeDomainEventRepoAsyncModuleOptions = Pick<
  ModuleMetadata,
  "imports"
> & {
  useFactory: (...args: any[]) => SequelizeDomainEventRepoOptions;
  inject: any[];
};

@Module({
  imports: [SequelizeModule.forFeature([DomainEventPM])],
  providers: [SequelizeDomainEventRepo],
  exports: [SequelizeDomainEventRepo],
})
export class SequelizeDomainEventRepoModule {
  @ProviderToken
  static OPTIONS: InjectionToken;

  static forRoot(
    options: SequelizeDomainEventRepoModuleOptions
  ): DynamicModule {
    return {
      module: SequelizeDomainEventRepoModule,
      providers: [
        {
          provide: SequelizeDomainEventRepoModule.OPTIONS,
          useValue: options,
        },
      ],
    };
  }

  static forRootAsync(
    options: SequelizeDomainEventRepoAsyncModuleOptions
  ): DynamicModule {
    const { imports, useFactory, inject } = options;

    return {
      module: SequelizeDomainEventRepoModule,
      imports,
      providers: [
        {
          provide: SequelizeDomainEventRepoModule.OPTIONS,
          useFactory,
          inject,
        },
      ],
    };
  }
}
