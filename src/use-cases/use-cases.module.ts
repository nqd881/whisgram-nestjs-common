import { DynamicModule, Module, ModuleMetadata } from "@nestjs/common";
import { CommandBus, CqrsModule, ICommandPublisher } from "@nestjs/cqrs";
import { UseCaseClass } from "./use-case";

export type UseCasesModuleOptions = Pick<
  ModuleMetadata,
  "imports" | "providers"
> & {
  useCases?: UseCaseClass[];
  commandPublisher?: ICommandPublisher;
};

@Module({})
export class UseCasesModule {
  static readonly COMMAND_BUS = Symbol.for("USE_CASES_COMMAND_BUS");

  static forRoot(options: UseCasesModuleOptions): DynamicModule {
    const { imports, providers, useCases, commandPublisher } = options;

    return {
      module: UseCasesModule,
      imports: [
        ...(imports ?? []),
        {
          ...CqrsModule.forRoot({
            commandPublisher,
          }),
          global: false,
        },
      ],
      providers: [
        ...(providers ?? []),
        ...(useCases ?? [])
          .map((useCase) => [useCase, useCase.Handler()])
          .flat(),
        {
          provide: UseCasesModule.COMMAND_BUS,
          useExisting: CommandBus,
        },
      ],
      exports: [UseCasesModule.COMMAND_BUS],
    };
  }
}
