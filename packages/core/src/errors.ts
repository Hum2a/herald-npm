export class HeraldAdapterError extends Error {
  constructor(
    message: string,
    public readonly adapterName?: string,
    public readonly cause?: unknown,
  ) {
    super(message)
    this.name = 'HeraldAdapterError'
  }
}

export class HeraldConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'HeraldConfigError'
  }
}
