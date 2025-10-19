import { InjectionToken, Module } from "@nestjs/common";
import { ProviderToken } from "nestjs-tools";
import { UnitOfWorkContext } from "./context";
import { UnitOfWorkService } from "./unit-of-work.service";

@Module({
  providers: [
    {
      provide: UnitOfWorkModule.CONTEXT,
      useValue: new UnitOfWorkContext(),
    },
    UnitOfWorkService,
  ],
  exports: [UnitOfWorkService, UnitOfWorkModule.CONTEXT],
})
export class UnitOfWorkModule {
  @ProviderToken
  static CONTEXT: InjectionToken;
}
