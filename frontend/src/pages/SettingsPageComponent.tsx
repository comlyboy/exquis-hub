import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SegmentedControlComponent } from '@/components/ui/SegmentedControlComponent';
import { useThemeStore, type ThemeName } from '@/store/theme.store';

const themes: { value: ThemeName; label: string }[] = [
	{ value: 'light', label: 'Light' },
	{ value: 'dark', label: 'Dark' },
];

export function SettingsPageComponent() {
	const { theme, setTheme } = useThemeStore();

	return (
		<>
			<PageHeaderComponent eyebrow="Workspace" title="Settings" />
			<CardLayoutComponent className="max-w-xl p-6">
				<h2 className="text-lg font-bold">Appearance</h2>
				<p className="mb-4 text-mute">Remembered on this device.</p>
				<SegmentedControlComponent
					label="Theme"
					options={themes}
					value={theme}
					onChange={setTheme}
				/>
			</CardLayoutComponent>
		</>
	);
}
