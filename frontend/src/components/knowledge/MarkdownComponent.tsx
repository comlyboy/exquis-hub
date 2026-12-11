import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Renders an article's Markdown in the hub's own type and colours. Raw HTML in the text is never rendered, and
 * links open in a new tab.
 */
export function MarkdownComponent({ children }: { children: string }) {
	return (
		<div className="flex flex-col gap-4 leading-relaxed">
			<ReactMarkdown
				remarkPlugins={[remarkGfm]}
				components={{
					h1: (props) => (
						<h2 className="mt-2 text-[32px] font-light" {...props} />
					),
					h2: (props) => <h3 className="mt-2 text-2xl font-light" {...props} />,
					h3: (props) => <h4 className="mt-1 text-xl font-normal" {...props} />,
					p: (props) => <p {...props} />,
					a: (props) => (
						<a
							target="_blank"
							rel="noopener noreferrer nofollow"
							className="text-link underline"
							{...props}
						/>
					),
					ul: (props) => (
						<ul className="flex list-disc flex-col gap-1.5 pl-6" {...props} />
					),
					ol: (props) => (
						<ol
							className="flex list-decimal flex-col gap-1.5 pl-6"
							{...props}
						/>
					),
					blockquote: (props) => (
						<blockquote
							className="rounded-[16px] border border-rule bg-paper px-5 py-3 text-mute"
							{...props}
						/>
					),
					code: ({ className, ...props }) => (
						<code
							className={
								className
									? 'font-mono text-sm'
									: 'rounded-md bg-paper px-1.5 py-0.5 font-mono text-[0.9em]'
							}
							{...props}
						/>
					),
					pre: (props) => (
						<pre
							className="overflow-x-auto rounded-[16px] border border-rule bg-paper p-5"
							{...props}
						/>
					),
					table: (props) => (
						<div className="overflow-x-auto rounded-[16px] border border-rule">
							<table
								className="w-full border-collapse text-left [&_tr:last-child_td]:border-b-0"
								{...props}
							/>
						</div>
					),
					th: (props) => (
						<th
							className="border-b border-rule px-4 py-2.5 font-medium"
							{...props}
						/>
					),
					td: (props) => (
						<td
							className="border-b border-rule px-4 py-2.5 last:border-b-0"
							{...props}
						/>
					),
					hr: () => <hr className="border-rule" />,
				}}
			>
				{children}
			</ReactMarkdown>
		</div>
	);
}
