/**
 * Thrown when an adapter cannot fetch or parse entries.
 *
 * @example
 * ```ts
 * throw new HeraldAdapterError('Returned 404', 'my-adapter')
 * ```
 */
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

/**
 * Thrown when `herald()` is called with an invalid configuration.
 *
 * @example
 * ```ts
 * throw new HeraldConfigError('herald() requires a source adapter.')
 * ```
 */
export class HeraldConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'HeraldConfigError'
  }
}
