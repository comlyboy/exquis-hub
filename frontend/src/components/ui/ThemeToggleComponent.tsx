import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useThemeStore } from '@/store/theme.store';

export function ThemeToggleComponent() {
	const { theme, setTheme } = useThemeStore();
	const nextTheme = theme === 'dark' ? 'light' : 'dark';
	const Icon = theme === 'dark' ? SunIcon : MoonIcon;

	return (
		<button
			type="button"
			aria-label={`Switch to ${nextTheme} theme`}
			onClick={() => setTheme(nextTheme)}
			className="grid size-10 cursor-pointer place-items-center rounded-xl hover:bg-brand-soft"
		>
			<Icon className="size-5" />
		</button>
	);
}
