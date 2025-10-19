import {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from "sequelize";
import {
  Column,
  DataType,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";

@Table({
  tableName: "domain_events",
  createdAt: false,
  updatedAt: false,
})
export class DomainEventPM extends Model<
  InferAttributes<DomainEventPM>,
  InferCreationAttributes<DomainEventPM>
> {
  @PrimaryKey
  @Column
  declare id: string;

  @Column
  declare modelId: string;

  @Column
  declare type: string;

  @Column(DataType.DATE)
  declare occurredOn: Date;

  @Column
  declare source: string;

  @Column(DataType.STRING)
  declare correlationIds: CreationOptional<string>;

  @Column(DataType.STRING)
  declare causationId: CreationOptional<string>;

  @Column
  declare payload: string;
}
