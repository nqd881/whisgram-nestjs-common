import { DynamicModule, InjectionToken, Module } from "@nestjs/common";
import { ClientOptions, KafkaConnectClient } from "kafka-connect-client";
import {
  KafkaConnectAsyncModuleOptions,
  KafkaConnectModuleOptions,
} from "./types";
import { ProviderToken } from "nestjs-tools";

@Module({
  imports: [],
  providers: [
    {
      provide: KafkaConnectClient,
      useFactory: (clientOptions: ClientOptions) => {
        return new KafkaConnectClient(clientOptions);
      },
      inject: [KafkaConnectModule.CLIENT_OPTIONS],
    },
  ],
  exports: [KafkaConnectClient],
})
export class KafkaConnectModule {
  @ProviderToken
  static CLIENT_OPTIONS: InjectionToken;

  static forRoot(options: KafkaConnectModuleOptions): DynamicModule {
    const { clientOptions, global } = options;

    return {
      module: KafkaConnectModule,
      providers: [
        {
          provide: KafkaConnectModule.CLIENT_OPTIONS,
          useValue: clientOptions,
        },
      ],
      global,
    };
  }

  static forRootAsync(options: KafkaConnectAsyncModuleOptions): DynamicModule {
    const { imports, useFactory, inject, global } = options;

    return {
      module: KafkaConnectModule,
      imports,
      providers: [
        {
          provide: KafkaConnectModule.CLIENT_OPTIONS,
          useFactory,
          inject,
        },
      ],
      global,
    };
  }
}
