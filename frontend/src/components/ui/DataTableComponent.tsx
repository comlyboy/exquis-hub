import { type ReactNode } from 'react';

export interface ITableColumn<TRow> {
	header: string;
	cell: (row: TRow) => ReactNode;
}

interface IDataTableComponentProps<TRow> {
	caption: string;
	columns: ITableColumn<TRow>[];
	rows: TRow[];
	rowKey: (row: TRow) => string;
	emptyMessage?: string;
}

export function DataTableComponent<TRow>({
	caption,
	columns,
	rows,
	rowKey,
	emptyMessage = 'Nothing to show.',
}: IDataTableComponentProps<TRow>) {
	return (
		<div className="mx-4 mb-6 overflow-x-auto border border-rule bg-panel sm:mx-8">
			<table className="w-full min-w-[700px] border-collapse text-left text-[15px]">
				<caption className="sr-only">{caption}</caption>
				<thead>
					<tr className="border-b border-rule">
						{columns.map((column) => (
							<th
								key={column.header}
								scope="col"
								className="px-4 py-4 text-base font-semibold"
							>
								{column.header}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr
							key={rowKey(row)}
							className="border-b border-rule last:border-0"
						>
							{columns.map((column) => (
								<td key={column.header} className="px-4 py-3 align-middle">
									{column.cell(row)}
								</td>
							))}
						</tr>
					))}
					{rows.length === 0 && (
						<tr>
							<td
								colSpan={columns.length}
								className="px-4 py-10 text-center text-mute"
							>
								{emptyMessage}
							</td>
						</tr>
					)}
				</tbody>
			</table>
		</div>
	);
}
