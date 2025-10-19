import { Injectable } from "@nestjs/common";
import { Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { UnitOfWorkContext } from "../context";
import { InjectUowContext } from "../decorators";
import { IUnitOfWorkOperation } from "../interfaces";
import { UnitOfWork } from "../unit-of-work";

@Injectable()
export class SequelizeUnitOfWork extends UnitOfWork {
  private _transaction?: Transaction;

  constructor(
    @InjectUowContext
    context: UnitOfWorkContext,
    private db: Sequelize
  ) {
    super(context);
  }

  async start() {
    if (this._transaction) return null;

    this._transaction = await this.db.transaction();
  }

  async execute<TResult>(
    operation: IUnitOfWorkOperation<TResult>
  ): Promise<TResult> {
    if (!this._transaction) throw new Error("Unit of work isn't started");

    return super.execute(operation);
  }

  async commit() {
    if (!this._transaction) throw new Error("Unit of work isn't started");

    this._transaction.commit();
  }

  async rollback() {
    if (!this._transaction) throw new Error("Unit of work isn't started");

    this._transaction.rollback();
  }

  transaction() {
    return this._transaction;
  }
}
