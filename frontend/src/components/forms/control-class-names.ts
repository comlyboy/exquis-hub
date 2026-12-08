import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export function controlClassNames(hasError: boolean) {
	return parseClassnames(
		'w-full rounded-[3px] border bg-panel px-3.5 py-3 text-ink outline-none focus:ring-4',
		{
			'border-danger focus:ring-danger/15': hasError,
			'border-edge focus:border-brand focus:ring-brand/15': !hasError,
		},
	);
}
