import { Transaction } from "sequelize";

export type TransactionResolver = () => Transaction | undefined;
