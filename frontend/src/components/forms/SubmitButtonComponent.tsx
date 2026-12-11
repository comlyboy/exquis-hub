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
			className="mt-2 w-full cursor-pointer rounded-full bg-accent px-6 py-3.5 leading-none font-medium text-on-accent hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
		>
			{textContent}
		</button>
	);
}
