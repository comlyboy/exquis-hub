import { useEffect, useId, useRef, type ReactNode } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { CloseIcon } from '@/components/ui/icons';

interface IDialogLayoutComponentProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	/** `drawer` slides in from the left edge, for the phone menu. */
	variant?: 'modal' | 'drawer';
	children: ReactNode;
}

/** Built on the native dialog element, which handles the focus trap and the Escape key. */
export function DialogLayoutComponent({
	isOpen,
	onClose,
	title,
	variant = 'modal',
	children,
}: IDialogLayoutComponentProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (isOpen && !dialog.open) dialog.showModal();
		if (!isOpen && dialog.open) dialog.close();
	}, [isOpen]);

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onClose={onClose}
			className={parseClassnames('bg-panel text-ink backdrop:bg-overlay', {
				'm-auto w-[min(29rem,calc(100vw-2rem))] rounded-md':
					variant === 'modal',
				'm-0 h-dvh max-h-dvh w-64 border-r border-rule': variant === 'drawer',
			})}
		>
			{isOpen && (
				<div className="p-6">
					<div className="mb-4 flex items-center justify-between gap-4">
						<h2 id={titleId} className="text-xl font-semibold">
							{title}
						</h2>
						<IconButtonComponent
							label="Close"
							icon={CloseIcon}
							onClick={onClose}
						/>
					</div>
					{children}
				</div>
			)}
		</dialog>
	);
}
