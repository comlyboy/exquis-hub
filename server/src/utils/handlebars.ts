import Handlebars from 'handlebars';

/**
 * Builds an email: `layout` is the page every email shares, and `content` is placed where it says `{{> main }}`.
 * `partials` are pieces several emails use, called as `{{> button label="..." }}` or, around words,
 * `{{#> paragraph }}...{{/paragraph}}`. Fields are HTML-escaped, so a name such as `<b>` shows as text.
 */
export function compileHtmlWithHandlebars({
	layout,
	content,
	partials = {},
	data,
}: {
	layout: string;
	content: string;
	partials?: Record<string, string>;
	data: Record<string, unknown>;
}) {
	// Its own instance, so partials registered here never leak into any other template.
	const instance = Handlebars.create();
	instance.registerPartial({ ...partials, main: content });
	return instance.compile(layout)(data);
}
