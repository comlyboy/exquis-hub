import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppComponent } from '@/AppComponent';
import { restoreSession } from '@/store/auth.store';
import { initEoh } from '@/store/eoh.store';
import { initSidebar } from '@/store/sidebar.store';

import './index.css';

// The saved session is read before anything draws, so the look is the person's own from the first paint.
await Promise.all([restoreSession(), initSidebar(), initEoh()]);

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<AppComponent />
	</StrictMode>,
);
