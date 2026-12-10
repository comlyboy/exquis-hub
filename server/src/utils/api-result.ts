import { type IBaseApiResult, type ObjectType } from './types.js';

/** Marks the body a route returns. The response interceptor wraps it with `success` and `statusCode`. */
export function apiResult<TBody extends ObjectType | ObjectType[]>(
	apiResponse: IBaseApiResult<TBody>,
) {
	return { ...apiResponse } as Readonly<IBaseApiResult<TBody>>;
}
