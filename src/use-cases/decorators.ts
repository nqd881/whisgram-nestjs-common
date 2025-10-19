import { Inject, Injectable } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import {
  USE_CASE_COMMAND_CLASS,
  USE_CASE_HANDLER_CLASS,
  USE_CASE_HANDLER_METHOD,
} from "./constants";
import {
  ExplicitUseCaseClass,
  InferredUseCasePayload,
  InferredUseCaseResult,
  UseCase,
  UseCaseHandlerFn,
} from "./use-case";
import { UseCaseCommand } from "./command";

export const UseCaseImpl = <TPayload, TResult>(
  target: ExplicitUseCaseClass<TPayload, TResult>
) => {
  class $Command extends UseCaseCommand<TPayload, TResult> {}

  @CommandHandler($Command)
  class $Handler implements ICommandHandler<$Command> {
    constructor(@Inject(target) private useCase: InstanceType<typeof target>) {}

    execute(command: $Command): Promise<TResult> {
      const { payload } = command;

      // Use getMetadata instead of getOwnMetadata, so we can have hierarchical effect
      const handler = Reflect.getMetadata(
        USE_CASE_HANDLER_METHOD,
        target.prototype
      ) as UseCaseHandlerFn<TPayload, TResult> | undefined;

      if (!handler) throw new Error("Handler method is not defined");

      return handler.call(this.useCase, payload);
    }
  }

  Reflect.defineMetadata(USE_CASE_COMMAND_CLASS, $Command, target);
  Reflect.defineMetadata(USE_CASE_HANDLER_CLASS, $Handler, target);

  Injectable()(target);
};

export const UseCaseHandler = <T extends UseCase>(
  target: any,
  propertyKey: string,
  descriptor: TypedPropertyDescriptor<
    UseCaseHandlerFn<InferredUseCasePayload<T>, InferredUseCaseResult<T>>
  >
) => {
  Reflect.defineMetadata(USE_CASE_HANDLER_METHOD, descriptor.value, target);
};
