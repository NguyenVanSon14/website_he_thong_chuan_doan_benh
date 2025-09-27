export default function DataTable({ columns = [], data = [], onEdit, onDelete }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map(c => <th key={c.key} className="text-left p-3">{c.header}</th>)}
            {(onEdit || onDelete) && <th className="text-left p-3">Thao tác</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row.id ?? idx} className="border-t">
              {columns.map(c => <td key={c.key} className="p-3">{row[c.key]}</td>)}
              {(onEdit || onDelete) && (
                <td className="p-3">
                  <div className="flex gap-2">
                    {onEdit && <button className="rounded-xl bg-slate-900 text-white px-3 py-1.5" onClick={() => onEdit(row)}>Sửa</button>}
                    {onDelete && <button className="rounded-xl bg-rose-600 text-white px-3 py-1.5" onClick={() => onDelete(row)}>Xoá</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
          {!data.length && (
            <tr><td className="p-4 text-slate-500" colSpan={columns.length + 1}>Chưa có dữ liệu</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
