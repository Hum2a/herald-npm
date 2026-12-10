import type { InjectionKey } from 'vue'
import type { UseHeraldReturn } from './types.js'

/** Shared Herald state provided by `HeraldProvider`. */
export const HeraldContext: InjectionKey<UseHeraldReturn> = Symbol('herald')
