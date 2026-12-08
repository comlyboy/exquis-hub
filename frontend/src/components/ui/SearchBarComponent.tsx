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
		<label className="flex items-center gap-3 rounded-full border border-rule px-5 py-3 focus-within:border-ink">
			<SearchIcon className="size-5 shrink-0 text-mute" />
			<input
				type="search"
				aria-label={label}
				placeholder={label}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="w-44 bg-transparent outline-none placeholder:text-mute"
			/>
		</label>
	);
}
