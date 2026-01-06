import { Types } from 'mongoose';
import { IIdGenerator } from '../../application/interfaces/IIdGenerator';

export class ObjectIdGenerator implements IIdGenerator {
  generate(): string {
    return new Types.ObjectId().toHexString();
  }

  isValid(id: string): boolean {
    return Types.ObjectId.isValid(id);
  }
}
