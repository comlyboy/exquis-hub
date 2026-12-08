import { useEffect, useState } from 'react';

/**
 * STAND-IN until the server exists: pretends each page takes a moment to load the first time it is
 * opened, so the placeholders can be seen. Replace with the stores' real loading flags, then delete.
 */
const SIMULATED_DELAY_MS = 900;
const loadedKeys = new Set<string>();

export function useSimulatedLoading(key: string) {
	const [, setLoadedCount] = useState(0);

	useEffect(() => {
		if (loadedKeys.has(key)) return;
		const timer = setTimeout(() => {
			loadedKeys.add(key);
			setLoadedCount((count) => count + 1);
		}, SIMULATED_DELAY_MS);
		return () => clearTimeout(timer);
	}, [key]);

	return !loadedKeys.has(key);
}
