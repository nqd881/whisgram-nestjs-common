export interface IDomainPersistenceUnit<TDomain = any, TPersistence = any> {
  id(): string | undefined;
  domainModel(): TDomain | undefined;
  persistenceModel(): TPersistence | undefined;
}

export interface IDomainPersistenceMapper<TDomain = any, TPersistence = any> {
  toDomain(persistenceModel: TPersistence): TDomain;
  toPersistence(domainModel: TDomain): TPersistence;
}
