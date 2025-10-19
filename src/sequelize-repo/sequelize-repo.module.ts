import { InjectionToken, Module, ModuleMetadata } from "@nestjs/common";
import { ProviderToken } from "nestjs-tools";
import {
  SequelizeRepoOptions,
  SequelizeRepoService,
} from "./sequelize-repo.service";

export type SequelizeRepoModuleOptions = Pick<ModuleMetadata, "imports"> & {
  useFactory: (...args: any) => SequelizeRepoOptions;
  inject?: any[];
  global?: boolean;
};

@Module({
  providers: [SequelizeRepoService],
  exports: [SequelizeRepoService],
})
export class SequelizeRepoModule {
  @ProviderToken
  static OPTIONS: InjectionToken;

  static forRoot(moduleOptions: SequelizeRepoModuleOptions) {
    const { imports, useFactory, inject, global } = moduleOptions;

    return {
      module: this,
      imports,
      providers: [
        {
          provide: SequelizeRepoModule.OPTIONS,
          useFactory,
          inject,
        },
      ],
      global,
    };
  }
}
