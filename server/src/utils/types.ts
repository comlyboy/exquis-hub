/** A generic key-value record. */
export type ObjectType<
	TValue = any,
	TKey extends string | number | symbol = string,
> = Record<TKey, TValue>;

/** Turns on extra logging where a helper supports it. */
export interface IBaseEnableDebug {
	enableDebug: boolean;
}

/** The body shape every route returns (before the response interceptor adds `success` and `statusCode`). */
export interface IBaseApiResult<TData = any> extends ObjectType {
	data?: TData;
	message?: string;
}
