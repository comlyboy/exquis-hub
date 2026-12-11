import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppComponent } from '@/AppComponent';
import { initSidebar } from '@/store/sidebar.store';
import { initTheme } from '@/store/theme.store';

import './index.css';

await Promise.all([initTheme(), initSidebar()]);

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<AppComponent />
	</StrictMode>,
);
