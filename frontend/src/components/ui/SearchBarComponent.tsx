import { SearchIcon } from '@/components/ui/icons';

interface ISearchBarComponentProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
}

/** Filters the list on the page as you type. */
export function SearchBarComponent({
	label,
	value,
	onChange,
}: ISearchBarComponentProps) {
	return (
		<label className="flex h-10 items-center gap-2.5 rounded-full border border-rule px-4 text-sm focus-within:border-ink">
			<SearchIcon className="size-4.5 shrink-0 text-mute" />
			<input
				type="search"
				aria-label={label}
				placeholder={label}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="w-44 bg-transparent outline-none focus-visible:outline-none! placeholder:text-mute"
			/>
		</label>
	);
}
