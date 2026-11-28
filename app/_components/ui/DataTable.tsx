import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export interface TableColumn<T> {
  header: string;
  className?: string;
  headerClassName?: string;
  render: (row: T, index: number) => ReactNode;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
}

export default function DataTable<T>({
  columns,
  data,
  getRowKey,
  loading = false,
  emptyMessage = "No records found.",
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 size={30} className="animate-spin text-[#082B78]" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex min-h-64 items-center justify-center px-5 text-center text-sm text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            {columns.map((column, index) => (
              <th
                key={`${column.header}-${index}`}
                className={`px-5 py-4 font-semibold ${column.headerClassName ?? ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {data.map((row, rowIndex) => (
            <tr key={getRowKey(row)} className="transition hover:bg-gray-50/70">
              {columns.map((column, columnIndex) => (
                <td
                  key={`${getRowKey(row)}-${columnIndex}`}
                  className={`px-5 py-4 ${column.className ?? ""}`}
                >
                  {column.render(row, rowIndex)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
