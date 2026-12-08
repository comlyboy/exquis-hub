import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useThemeStore } from '@/store/theme.store';

export function ThemeToggleComponent() {
	const { theme, setTheme } = useThemeStore();
	const nextTheme = theme === 'dark' ? 'light' : 'dark';

	return (
		<IconButtonComponent
			label={`Switch to ${nextTheme} theme`}
			icon={theme === 'dark' ? SunIcon : MoonIcon}
			onClick={() => setTheme(nextTheme)}
		/>
	);
}
