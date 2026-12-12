import Handlebars from 'handlebars';

/**
 * Builds an email: `layout` is the page every email shares and `content` is placed where it says `{{> main }}`. Fields
 * are HTML-escaped, so a name such as `<b>` shows as text.
 */
export function compileHtmlWithHandlebars({
	layout,
	content,
	data,
}: {
	layout: string;
	content: string;
	data: Record<string, unknown>;
}) {
	// Its own instance, so partials registered here never leak into any other template.
	const instance = Handlebars.create();
	instance.registerPartial('main', content);
	return instance.compile(layout)(data);
}
