import { parseClassnames } from '@/utils/parseClassnames';

export function controlClassNames(hasError: boolean) {
	return parseClassnames(
		'w-full rounded-[14px] border bg-paper px-5 py-3 text-base text-ink outline-none focus:ring-2',
		{
			'border-danger focus:ring-danger/40': hasError,
			'border-rule focus:border-ink focus:ring-ink/20': !hasError,
		},
	);
}
