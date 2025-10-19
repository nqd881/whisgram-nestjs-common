import { Inject, Injectable, Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";
import { CommandBus } from "@nestjs/cqrs";
import { Test } from "@nestjs/testing";
import {
  UseCase,
  UseCaseHandler,
  UseCaseImpl,
  UseCasesModule,
} from "../src/use-cases";

class User {
  constructor(public readonly id: string, public readonly name: string) {}
}

@Injectable()
class IdService {
  randomId() {
    return "123";
  }
}

type CreateUserPayload = {
  name: string;
};

type CreateUserResult = {
  user: User;
};

@Injectable()
abstract class BaseUseCase<TPayload = any, TResult = any> extends UseCase<
  TPayload,
  TResult
> {
  constructor(protected idService: IdService) {
    super();
  }

  @UseCaseHandler
  handle(payload: TPayload): Promise<TResult> {
    return this.execute(payload);
  }

  abstract execute(payload: TPayload): Promise<TResult>;
}

@UseCaseImpl
class CreateUser extends BaseUseCase<CreateUserPayload, CreateUserResult> {
  async execute(payload: CreateUserPayload): Promise<CreateUserResult> {
    const id = this.idService.randomId();

    return {
      user: new User(id, payload.name),
    };
  }
}

@Injectable()
class AppService {
  constructor(
    @Inject(UseCasesModule.CommandBus) private commandBus: CommandBus
  ) {}

  createUser(name: string) {
    const command = CreateUser.command({ name });

    return this.commandBus.execute(command);
  }
}

@Module({
  providers: [IdService],
  exports: [IdService],
})
class HelperModule {}

@Module({
  imports: [
    UseCasesModule.forRoot({
      imports: [HelperModule],
      useCases: [CreateUser],
    }),
  ],
  providers: [AppService],
  exports: [AppService],
})
class AppModule {}

describe("UseCasesModule", () => {
  it("Decorator work properly", async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DiscoveryModule, AppModule],
    }).compile();

    // Module ref must be init-ed because when the command handlers just be registered when hook onApplicationBoostrap called
    // The compiled moduleRef above just compiled module, the hooks are not called to run => No command handler registered to command-bus
    await moduleRef.init();

    const appService = moduleRef.get(AppService);

    const { user } = await appService.createUser("DAI");

    expect(user.id).toBe("123");
    expect(user.name).toBe("DAI");
  });
});
