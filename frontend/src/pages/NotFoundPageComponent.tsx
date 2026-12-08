import { Link } from 'react-router';

export function NotFoundPageComponent() {
	return (
		<div className="px-4 py-20 text-center">
			<h1 className="text-3xl font-semibold">Page not found</h1>
			<p className="mt-2 text-mute">
				The address may be wrong, or the page has moved.
			</p>
			<Link to="/" className="mt-6 inline-block font-semibold text-brand-text">
				Go home
			</Link>
		</div>
	);
}
