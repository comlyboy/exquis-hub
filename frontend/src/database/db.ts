import localforage from 'localforage';

/** The browser database (IndexedDB), with one object store per kind of data, like tables. */
function initIndexDatabase<TStoreName extends string>(
	databaseName: string,
	storeNames: TStoreName[],
) {
	const stores = Object.fromEntries(
		storeNames.map((storeName) => [
			storeName,
			// IndexedDB only: without `driver`, localforage can fall back to localStorage.
			localforage.createInstance({
				name: databaseName,
				storeName,
				driver: localforage.INDEXEDDB,
			}),
		]),
	) as Record<TStoreName, LocalForage>;

	return {
		put: async <TData>({
			storeName,
			key,
			data,
		}: {
			storeName: TStoreName;
			key: string;
			data: TData;
		}) => {
			await stores[storeName].setItem(key, data);
		},
		get: async <TData>({
			storeName,
			key,
		}: {
			storeName: TStoreName;
			key: string;
		}) => await stores[storeName].getItem<TData>(key),
		remove: async ({
			storeName,
			key,
		}: {
			storeName: TStoreName;
			key: string;
		}) => {
			await stores[storeName].removeItem(key);
		},
		clear: async ({ storeName }: { storeName: TStoreName }) => {
			await stores[storeName].clear();
		},
	};
}

/**
 * The browser database holds the sign-in and the business information, nothing else, as in Workinance. Everything
 * else is fetched from the server.
 */
export const database = initIndexDatabase('exquis-hub', ['auth']);
