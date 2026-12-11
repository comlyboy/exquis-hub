import { parseClassnames } from '@/utils/parseClassnames';

interface IAvatarComponentProps {
	name: string;
	size?: 'small' | 'large';
	/** Shows a presence dot when set. */
	isOnline?: boolean;
	/** `accent` is the primary colour with white initials, like the signed-in person's own avatar. */
	tone?: 'chip' | 'accent';
}

/** Initials stand in for a photo until pictures can be uploaded. */
export function AvatarComponent({
	name,
	size = 'small',
	isOnline,
	tone = 'chip',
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
					'grid place-items-center rounded-full font-medium',
					{
						'size-10 text-sm': size === 'small',
						'size-16 text-xl': size === 'large',
						'bg-chip text-on-chip': tone === 'chip',
						'bg-accent text-on-accent': tone === 'accent',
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
