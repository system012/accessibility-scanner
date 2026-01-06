export interface IIdGenerator {
  generate(): string;
  isValid(id: string): boolean;
}
