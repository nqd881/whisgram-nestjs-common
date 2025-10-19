import { IDomainPersistenceMapper, IDomainPersistenceUnit } from "./types";

export class DomainPersistenceUnit<
  TDomain extends Object = any,
  TPersistence extends Object = any
> implements IDomainPersistenceUnit<TDomain, TPersistence>
{
  static readonly KEY_METADATA = "__dpu__";

  static of(instance: any): LoadedDPU | undefined {
    return Reflect.getMetadata(DomainPersistenceUnit.KEY_METADATA, instance);
  }

  protected _id?: string;
  protected _domainModel?: TDomain;
  protected _persistenceModel?: TPersistence;

  constructor(
    protected mapper: IDomainPersistenceMapper<TDomain, TPersistence>
  ) {}

  private attachMetadata() {
    if (!this.isLoaded()) throw new Error();

    Reflect.defineMetadata(
      DomainPersistenceUnit.KEY_METADATA,
      this,
      this._domainModel!
    );

    Reflect.defineMetadata(
      DomainPersistenceUnit.KEY_METADATA,
      this,
      this._persistenceModel!
    );
  }

  isLoaded(): this is LoadedDPU<TDomain, TPersistence> {
    return (
      this._id !== undefined &&
      this._domainModel !== undefined &&
      this._persistenceModel !== undefined
    );
  }

  protected asLoaded(): LoadedDPU<TDomain, TPersistence> {
    return this as LoadedDPU<TDomain, TPersistence>;
  }

  fromDomainModel(
    id: string,
    domainModel: TDomain
  ): LoadedDPU<TDomain, TPersistence> {
    if (this.isLoaded()) throw new Error("Unit is loaded before");

    this._id = id;
    this._domainModel = domainModel;

    this._persistenceModel = this.derivePersistenceModel();

    this.attachMetadata();

    return this.asLoaded();
  }

  derivePersistenceModel() {
    if (!this._domainModel) throw new Error("Domain model is not loaded");

    return this.mapper.toPersistence(this._domainModel);
  }

  refreshPersistenceModel() {
    this._persistenceModel = this.derivePersistenceModel();

    return this;
  }

  fromPersistenceModel(
    id: string,
    persistenceModel: TPersistence
  ): LoadedDPU<TDomain, TPersistence> {
    if (this.isLoaded()) throw new Error("Unit is loaded before");

    this._id = id;
    this._persistenceModel = persistenceModel;

    this._domainModel = this.deriveDomainModel();

    this.attachMetadata();

    return this.asLoaded();
  }

  deriveDomainModel() {
    if (!this._persistenceModel)
      throw new Error("Persistence model is not loaded");

    return this.mapper.toDomain(this._persistenceModel);
  }

  refreshDomainModel() {
    this._domainModel = this.deriveDomainModel();

    return this;
  }

  id() {
    return this._id;
  }

  domainModel() {
    return this._domainModel;
  }

  persistenceModel() {
    return this._persistenceModel;
  }
}

export interface LoadedDPU<
  TDomain extends Object = any,
  TPersistence extends Object = any
> extends DomainPersistenceUnit<TDomain, TPersistence> {
  id(): string;
  domainModel(): TDomain;
  persistenceModel(): TPersistence;
}
