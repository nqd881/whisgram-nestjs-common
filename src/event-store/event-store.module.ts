import {
  DynamicModule,
  Module,
  ModuleMetadata,
  Provider,
  Type,
} from "@nestjs/common";
import { EventStore } from "./event-store";
import {
  IEvent,
  IEventDeserializer,
  IEventRepo,
  IEventSerializer,
} from "./interfaces";
import { Tokens } from "./tokens";

export interface EventStoreOptions<
  E extends IEvent = IEvent,
  SE extends any = any
> {
  repo: IEventRepo<SE>;
  serializer: IEventSerializer<E, SE>;
  deserializer: IEventDeserializer<E, SE>;
}

export interface EventStoreModuleOptions<
  E extends IEvent = IEvent,
  SE extends any = any
> extends EventStoreOptions<E, SE> {
  global?: boolean;
}

export interface EventStoreOptionsBuilder<
  E extends IEvent = IEvent,
  SE extends any = any
> {
  build(): EventStoreOptions<E, SE> | Promise<EventStoreOptions<E, SE>>;
}

export interface EventStoreModuleAsyncOptions
  extends Pick<ModuleMetadata, "imports" | "exports"> {
  useClass?: Type<EventStoreOptionsBuilder>;
  useFactory?: (
    ...args: any[]
  ) => EventStoreOptions | Promise<EventStoreOptions>;
  inject?: any[];
  global?: boolean;
}

@Module({
  providers: [EventStore],
  exports: [EventStore, Tokens.REPO, Tokens.SERIALIZER, Tokens.DESERIALIZER],
})
export class EventStoreModule {
  static tokens() {
    return Tokens;
  }

  static forRoot(options: EventStoreModuleOptions): DynamicModule {
    const { REPO, SERIALIZER, DESERIALIZER } = Tokens;

    return {
      module: EventStoreModule,
      providers: [
        { provide: REPO, useValue: options.repo },
        { provide: SERIALIZER, useValue: options.serializer },
        { provide: DESERIALIZER, useValue: options.deserializer },
      ],
      global: options?.global,
    };
  }

  static forRootAsync(options: EventStoreModuleAsyncOptions): DynamicModule {
    const providers = this.createAsyncProviders(options);

    return {
      module: EventStoreModule,
      imports: options?.imports,
      providers,
      global: options?.global,
      exports: [...(options?.exports ?? [])],
    };
  }

  private static createAsyncProviders(
    options: EventStoreModuleAsyncOptions
  ): Provider[] {
    const { REPO, SERIALIZER, DESERIALIZER, OPTIONS } = Tokens;

    const repoProvider: Provider = {
      provide: REPO,
      useFactory: (options: EventStoreOptions) => {
        return options.repo;
      },
      inject: [OPTIONS],
    };

    const serializerProvider: Provider = {
      provide: SERIALIZER,
      useFactory: (options: EventStoreOptions) => {
        return options.serializer;
      },
      inject: [OPTIONS],
    };

    const deserializerProvider: Provider = {
      provide: DESERIALIZER,
      useFactory: (options: EventStoreOptions) => {
        return options.deserializer;
      },
      inject: [OPTIONS],
    };

    if (options?.useClass) {
      return [
        repoProvider,
        serializerProvider,
        deserializerProvider,
        {
          provide: OPTIONS,
          useFactory: (optionsBuilder: EventStoreOptionsBuilder) => {
            return optionsBuilder.build();
          },
          inject: [options.useClass],
        },
      ];
    }

    if (options?.useFactory) {
      return [
        repoProvider,
        serializerProvider,
        deserializerProvider,
        {
          provide: OPTIONS,
          useFactory: options.useFactory,
          inject: options?.inject,
        },
      ];
    }

    throw new Error("Lack of useClass or useFactory");
  }
}
