import { useState } from 'react';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useAuthStore, useTheme, type ThemeName } from '@/store/auth.store';
import { pillClassNames, pillRowClassNames } from '@/utils/pillClassNames';

const choices: { value: ThemeName; label: string; icon: typeof SunIcon }[] = [
	{ value: 'light', label: 'Light', icon: SunIcon },
	{ value: 'dark', label: 'Dark', icon: MoonIcon },
];

/** The look of the app is a setting of the profile: it follows the person to any device they sign in on. */
export function AppearanceSettingsComponent() {
	const theme = useTheme();
	const updatePreferredTheme = useAuthStore(
		(state) => state.updatePreferredTheme,
	);
	// The look only changes once the server has saved the choice, so the buttons wait for its answer.
	const [isSaving, setIsSaving] = useState(false);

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
						disabled={isSaving}
						onClick={async () => {
							setIsSaving(true);
							await updatePreferredTheme(value);
							setIsSaving(false);
						}}
						className={pillClassNames(
							theme === value,
							'disabled:cursor-wait disabled:opacity-60',
						)}
					>
						<Icon className="size-5" />
						{label}
					</button>
				))}
			</div>
		</CardLayoutComponent>
	);
}
