import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export function controlClassNames(hasError: boolean) {
	return parseClassnames(
		'w-full rounded-2xl border bg-panel px-4 py-3 text-ink outline-none transition-colors focus:ring-4',
		{
			'border-danger focus:ring-danger/15': hasError,
			'border-rule hover:border-edge focus:border-brand focus:ring-brand/15':
				!hasError,
		},
	);
}
