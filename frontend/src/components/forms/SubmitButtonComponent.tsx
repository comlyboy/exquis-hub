interface ISubmitButtonComponentProps {
	textContent: string;
	isDisabled?: boolean;
}

export function SubmitButtonComponent({
	textContent,
	isDisabled,
}: ISubmitButtonComponentProps) {
	return (
		<button
			type="submit"
			disabled={isDisabled}
			className="w-full cursor-pointer rounded-full bg-brand px-6 py-3.5 leading-none font-semibold text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
		>
			{textContent}
		</button>
	);
}
