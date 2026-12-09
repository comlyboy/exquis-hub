import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface IAvatarComponentProps {
	name: string;
	size?: 'small' | 'large';
	/** Shows a presence dot when set. */
	isOnline?: boolean;
}

/** Initials stand in for a photo until pictures can be uploaded. */
export function AvatarComponent({
	name,
	size = 'small',
	isOnline,
}: IAvatarComponentProps) {
	const initials = name
		.split(' ')
		.map((part) => part[0])
		.slice(0, 2)
		.join('')
		.toUpperCase();

	return (
		<span className="relative inline-flex shrink-0">
			<span
				aria-hidden="true"
				className={parseClassnames(
					'grid place-items-center rounded-full bg-chip text-on-chip',
					{
						'size-10 text-sm': size === 'small',
						'size-16 text-xl': size === 'large',
					},
				)}
			>
				{initials}
			</span>
			{isOnline !== undefined && (
				<span
					role="img"
					aria-label={isOnline ? 'Online' : 'Offline'}
					className={parseClassnames(
						'absolute right-0 bottom-0 size-3 rounded-full border-2 border-panel',
						{ 'bg-dot-success': isOnline, 'bg-rule': !isOnline },
					)}
				/>
			)}
		</span>
	);
}
