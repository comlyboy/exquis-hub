import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export function controlClassNames(hasError: boolean) {
	return parseClassnames(
		'w-full rounded-[28px] border bg-paper px-6 py-3.5 text-ink outline-none focus:ring-2',
		{
			'border-danger focus:ring-danger/40': hasError,
			'border-rule focus:border-ink focus:ring-ink/20': !hasError,
		},
	);
}
