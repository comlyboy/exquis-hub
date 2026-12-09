import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { CheckIcon, PlusIcon } from '@/components/ui/icons';

export interface IComboboxChoice {
	label: string;
	value: string;
}

interface IComboboxOptionsComponentProps {
	id: string;
	isMulti?: boolean;
	choices: IComboboxChoice[];
	isSelected: (value: string) => boolean;
	highlightedIndex: number;
	onHighlight: (index: number) => void;
	onPick: (choice: IComboboxChoice) => void;
	searchText: string;
	/** Inside a dialog the panel sits in the flow, so the dialog grows instead of clipping it. */
	isInline?: boolean;
	/** Hands each option's element to the owner, which scrolls the highlighted one into view. */
	registerOption: (index: number, element: HTMLButtonElement | null) => void;
	/** The row that turns the typed text into a new choice. Absent when creating is off or the text already exists. */
	create?: {
		label: string;
		isCreating: boolean;
		onCreate: () => void;
	};
}

/** The dropdown panel of the select and multi-select: a listbox in the hub's panel surface. */
export function ComboboxOptionsComponent({
	id,
	isMulti,
	choices,
	isSelected,
	highlightedIndex,
	onHighlight,
	onPick,
	searchText,
	registerOption,
	isInline,
	create,
}: IComboboxOptionsComponentProps) {
	const createRowIndex = choices.length;

	return (
		<div
			id={id}
			role="listbox"
			aria-multiselectable={isMulti || undefined}
			className={parseClassnames(
				'z-20 mt-2 w-full overflow-hidden rounded-[24px] border border-rule bg-panel shadow-xl',
				isInline ? 'relative' : 'absolute',
			)}
		>
			<div className="max-h-60 overflow-y-auto p-2">
				{choices.length === 0 && !create ? (
					<p className="px-4 py-2.5 text-sm text-mute">
						{searchText
							? `No matches for "${searchText}"`
							: 'No options available'}
					</p>
				) : (
					<>
						{choices.map((choice, index) => {
							const selected = isSelected(choice.value);
							return (
								<button
									key={choice.value}
									ref={(element) => {
										registerOption(index, element);
									}}
									type="button"
									role="option"
									data-value={choice.value}
									aria-selected={selected}
									onMouseEnter={() => onHighlight(index)}
									// Keeps focus in the input, so choosing never closes the panel by blurring it.
									onMouseDown={(event) => event.preventDefault()}
									onClick={() => onPick(choice)}
									className={parseClassnames(
										'flex w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] px-4 py-2.5 text-left',
										{
											'bg-paper': index === highlightedIndex,
											'font-medium text-link': selected,
										},
									)}
								>
									{choice.label}
									{selected && <CheckIcon className="size-4 shrink-0" />}
								</button>
							);
						})}
						{create && (
							<button
								ref={(element) => {
									registerOption(createRowIndex, element);
								}}
								type="button"
								onMouseEnter={() => onHighlight(createRowIndex)}
								onMouseDown={(event) => event.preventDefault()}
								onClick={create.onCreate}
								disabled={create.isCreating}
								className={parseClassnames(
									'flex w-full cursor-pointer items-center gap-2 rounded-[18px] px-4 py-2.5 text-left font-medium text-link disabled:cursor-not-allowed disabled:opacity-60',
									{ 'bg-paper': highlightedIndex === createRowIndex },
								)}
							>
								<PlusIcon className="size-4 shrink-0" />
								{create.label}
							</button>
						)}
					</>
				)}
			</div>
		</div>
	);
}
