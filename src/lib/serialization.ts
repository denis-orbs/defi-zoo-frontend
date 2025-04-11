import BigNumber from 'bignumber.js'

/**
 * Custom type annotations for serialized objects
 */
type SerializedBigNumber = {
  __type: 'BigNumber'
  value: string
}

type SerializedValue =
  | SerializedBigNumber
  | SerializedValue[]
  | { [key: string]: SerializedValue }
  | string
  | number
  | boolean
  | null
  | undefined

/**
 * Converts all BigNumber instances in an object to a serializable format
 *
 * @param obj - The object to serialize
 * @returns A deep clone with all BigNumbers converted to serializable format
 */
export function serializeData(obj: any): SerializedValue {
  if (obj === null || obj === undefined) {
    return obj
  }

  if (obj instanceof BigNumber) {
    return {
      __type: 'BigNumber',
      value: obj.toString(),
    }
  }

  if (Array.isArray(obj)) {
    return obj.map(item => (item !== null ? serializeData(item) : null))
  }

  if (typeof obj === 'object') {
    const result: Record<string, SerializedValue> = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined) {
        result[key] = serializeData(obj[key])
      }
    }
    return result
  }

  return obj
}

/**
 * Converts all serialized BigNumber objects back to BigNumber instances
 *
 * @param obj - The serialized object to deserialize
 * @returns A deep clone with all serialized BigNumbers converted back to BigNumber instances
 */
export function deserializeData(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj
  }

  if (obj && typeof obj === 'object' && obj.__type === 'BigNumber' && obj.value) {
    return new BigNumber(obj.value)
  }

  if (Array.isArray(obj)) {
    return obj.map(item => (item !== null ? deserializeData(item) : null))
  }

  if (typeof obj === 'object') {
    const result: Record<string, any> = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined) {
        result[key] = deserializeData(obj[key])
      }
    }
    return result
  }

  return obj
}
