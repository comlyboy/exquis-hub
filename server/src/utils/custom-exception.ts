/**
 * An error with an HTTP status. Wraps a message, an `Error` or an error-like object; the status comes from
 * the explicit argument, then from the wrapped error, then falls back to 400. Replica of `CustomException`
 * in @incloodsolutions/toolkit.
 */
export class CustomException extends Error {
	public readonly status: number;
	/** Alias of `status`, because different libraries read one name or the other. */
	public readonly statusCode: number;

	constructor(error: unknown, statusCode?: number, options?: ErrorOptions) {
		const normalized = CustomException.normalize(error, statusCode);
		super(normalized.message, {
			...options,
			cause: options?.cause || normalized.cause,
		});
		this.name = this.constructor.name;
		this.status = normalized.status;
		this.statusCode = normalized.status;
		if (normalized.cause instanceof Error && normalized.cause.stack) {
			this.stack = normalized.cause.stack;
		} else if (typeof Error.captureStackTrace === 'function') {
			Error.captureStackTrace(this, this.constructor);
		}
	}

	private static normalize(
		error: unknown,
		fallbackStatus = 400,
	): { message: string; status: number; cause?: Error } {
		if (error instanceof CustomException) {
			return { message: error.message, status: error.status, cause: error };
		}
		if (error instanceof Error) {
			const wrapped = error as Error & { status?: number; statusCode?: number };
			return {
				message: wrapped.message,
				status: wrapped.status ?? wrapped.statusCode ?? fallbackStatus,
				cause: wrapped,
			};
		}
		if (typeof error === 'string') {
			return { message: error, status: fallbackStatus };
		}
		if (error && typeof error === 'object') {
			const shape = error as {
				message?: unknown;
				status?: unknown;
				statusCode?: unknown;
			};
			return {
				message: (shape.message as string) || 'An unexpected error occurred.',
				status:
					typeof shape.status === 'number'
						? shape.status
						: typeof shape.statusCode === 'number'
							? shape.statusCode
							: fallbackStatus,
			};
		}
		return { message: 'An unexpected error occurred.', status: fallbackStatus };
	}
}
