import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppComponent } from '@/AppComponent';
import { initSession } from '@/store/auth.store';
import { initTheme } from '@/store/theme.store';

import './index.css';

await Promise.all([initTheme(), initSession()]);

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<AppComponent />
	</StrictMode>,
);
