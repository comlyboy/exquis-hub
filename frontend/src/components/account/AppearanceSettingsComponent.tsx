import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore, type ThemeName } from '@/store/theme.store';
import { pillClassNames, pillRowClassNames } from '@/utils/pillClassNames';

const choices: { value: ThemeName; label: string; icon: typeof SunIcon }[] = [
	{ value: 'light', label: 'Light', icon: SunIcon },
	{ value: 'dark', label: 'Dark', icon: MoonIcon },
];

/** The look of the app is a setting of the profile: it follows the person to any device they sign in on. */
export function AppearanceSettingsComponent() {
	const theme = useThemeStore((state) => state.theme);
	const updatePreferredTheme = useAuthStore(
		(state) => state.updatePreferredTheme,
	);

	return (
		<CardLayoutComponent dataTour="appearance">
			<h2 className="text-2xl font-light">Appearance</h2>
			<p className="text-sm text-mute">
				Choose the look you prefer. It is saved to your profile.
			</p>
			<div role="group" aria-label="Theme" className={pillRowClassNames}>
				{choices.map(({ value, label, icon: Icon }) => (
					<button
						key={value}
						type="button"
						aria-pressed={theme === value}
						onClick={() => void updatePreferredTheme(value)}
						className={pillClassNames(theme === value)}
					>
						<Icon className="size-5" />
						{label}
					</button>
				))}
			</div>
		</CardLayoutComponent>
	);
}
