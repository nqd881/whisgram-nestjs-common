import { InjectRef } from "nestjs-tools";
import { DomainModule } from "./domain.module";

export const InjectDomain = InjectRef(() => DomainModule.DOMAIN);
