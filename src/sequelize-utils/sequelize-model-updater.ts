import { isNil } from "lodash";
import { Transaction } from "sequelize";
import { Model, ModelCtor } from "sequelize-typescript";

export type UpdateOperation = () => Promise<any>;

export type ModelPair<T> = {
  s?: T;
  t?: T;
};

export class SequelizeModelMatcher<T extends Model> {
  constructor(private modelCtor: ModelCtor<T>) {}

  match(x: T, y: T) {
    const primaryKeys = this.modelCtor.primaryKeyAttributes;

    return primaryKeys.every((pk) => {
      return x[pk] === y[pk];
    });
  }
}

export class SequelizeModelUpdater {
  private operations: UpdateOperation[] = [];

  constructor(private transaction?: Transaction) {}

  update<T extends Model>(source: T, target?: T | null): UpdateOperation[] {
    this.operations = [];

    return this._update(source, target);
  }

  _update<T extends Model>(source: T, target?: T | null): UpdateOperation[] {
    if (target) {
      const modelType = source.constructor as ModelCtor<T>;

      const attributes = modelType.getAttributes();

      Object.keys(attributes).forEach((attribute) => {
        source[attribute] = target[attribute];
      });

      const associations = modelType.associations;

      Object.entries(associations).forEach(([key, association]) => {
        const s = source[key];
        const t = target[key];

        if (association.isMultiAssociation) {
          const arrSource = Array.isArray(s) ? s : [];
          const arrTarget = Array.isArray(t) ? t : [];

          this.updateArray(arrSource, arrTarget);
        } else {
          this.updatePair({ s, t });
        }
      });
    }

    this.operations.push(() => source.save({ transaction: this.transaction }));

    return this.operations;
  }

  updatePair<T extends Model>(pair: ModelPair<T>) {
    const { s, t } = pair;

    if (s && t) {
      this._update(s, t);
    } else if (!s && t) {
      this.operations.push(() => t.save({ transaction: this.transaction }));
    } else if (!t && s) {
      this.operations.push(() => s.destroy({ transaction: this.transaction }));
    }
  }

  updateArray<T extends Model>(source: T[], target: T[]) {
    const pairs = this.buildPairs(source, target);

    pairs.forEach((pair) => this.updatePair(pair));
  }

  buildPairs<T extends Model>(source: T[], target: T[]): ModelPair<T>[] {
    source = source.filter((s) => !isNil(s));
    target = target.filter((t) => !isNil(t));

    if (source.length == 0 && target.length == 0) return [];

    const modelCtor = (source[0] || target[0]).constructor as ModelCtor<T>;
    const matcher = new SequelizeModelMatcher(modelCtor);

    const targetTracking = Array(target.length).fill(true);
    const pairs: ModelPair<T>[] = [];

    source.forEach((s) => {
      const tIndex = target.findIndex((_t) => {
        if (!_t) return false;

        return matcher.match(s, _t);
      });

      const t = target[tIndex];

      pairs.push({ s, t });

      if (t) targetTracking[tIndex] = false;
    });

    target.forEach((t, index) => {
      if (targetTracking[index]) {
        pairs.push({ t });
      }
    });

    return pairs;
  }
}
