import React from 'react';

interface TableProps {
  columns: string[];
  data: Array<Record<string, any>>;
  renderCell?: (row: Record<string, any>, col: string) => React.ReactNode;
}

export function Table({ columns, data, renderCell }: TableProps) {
  return (
    <table className="min-w-full border border-gray-200">
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col} className="px-4 py-2 border-b bg-gray-50 text-left font-semibold">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="text-center py-4 text-gray-400">
              No data
            </td>
          </tr>
        ) : (
          data.map((row, i) => (
            <tr key={i} className="border-b">
              {columns.map((col) => (
                <td key={col} className="px-4 py-2">
                  {renderCell ? renderCell(row, col) : row[col]}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
