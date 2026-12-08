interface ISearchBarComponentProps {
	scope: string;
	value: string;
	onChange: (value: string) => void;
}

/** Filters the list below as you type. */
export function SearchBarComponent({
	scope,
	value,
	onChange,
}: ISearchBarComponentProps) {
	return (
		<div className="mx-4 mb-5 flex flex-wrap border border-rule bg-panel sm:mx-8">
			<span className="flex items-center border-r border-rule px-5 py-4">
				Search in: {scope}
			</span>
			<input
				type="search"
				aria-label={`Search ${scope.toLowerCase()}`}
				placeholder="Enter keyword"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="min-w-0 flex-1 bg-transparent px-5 py-4 outline-none placeholder:text-mute"
			/>
		</div>
	);
}
