import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppComponent } from '@/AppComponent';
import { initTheme } from '@/store/theme.store';

import './index.css';

await initTheme();

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<AppComponent />
	</StrictMode>,
);
