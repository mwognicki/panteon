export abstract class Operation<Dto> {
  constructor(public readonly dto: Dto) {}
}
