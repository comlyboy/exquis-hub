import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useCurrentUser } from '@/store/auth.store';
import { useThemeStore, type ThemeName } from '@/store/theme.store';
import { parseClassnames } from '@/utils/parseClassnames';

const choices: { value: ThemeName; label: string; icon: typeof SunIcon }[] = [
	{ value: 'dark', label: 'Dark', icon: MoonIcon },
	{ value: 'light', label: 'Light', icon: SunIcon },
];

/** The look of the app is a setting of the profile: it follows the person to any device they sign in on, once the server keeps it. */
export function AppearanceSettingsComponent() {
	const currentUser = useCurrentUser();
	const { theme, setTheme } = useThemeStore();

	return (
		<CardLayoutComponent>
			<h2 className="text-2xl font-light">Appearance</h2>
			<p className="text-sm text-mute">
				Choose the look you prefer. It is saved to your profile.
			</p>
			<div role="group" aria-label="Theme" className="flex flex-wrap gap-2.5">
				{choices.map(({ value, label, icon: Icon }) => (
					<button
						key={value}
						type="button"
						aria-pressed={theme === value}
						onClick={() => setTheme(value, currentUser.email)}
						className={parseClassnames(
							'flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 font-normal',
							{
								'border-invert bg-invert text-on-invert': theme === value,
								'border-rule hover:border-ink': theme !== value,
							},
						)}
					>
						<Icon className="size-4" />
						{label}
					</button>
				))}
			</div>
		</CardLayoutComponent>
	);
}
