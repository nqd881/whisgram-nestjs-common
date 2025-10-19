import { InjectRef } from "nestjs-tools";
import { UnitOfWorkModule } from "./unit-of-work.module";

export const InjectUowContext = InjectRef(() => UnitOfWorkModule.CONTEXT);
