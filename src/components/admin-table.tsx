export function AdminTable({ headers, children, empty }: { headers: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="mt-8 overflow-x-auto rounded-2xl border border-espresso/10 bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-ivory text-xs uppercase tracking-[0.16em] text-espresso/60">
          <tr>{headers.map((h) => <th key={h} className="px-5 py-4">{h}</th>)}</tr>
        </thead>
        <tbody>
          {empty ? (
            <tr><td colSpan={headers.length} className="px-5 py-8 text-center text-espresso/55">Nothing here yet.</td></tr>
          ) : children}
        </tbody>
      </table>
    </div>
  );
}

export function StatusForm({ action, id, value, options }: { action: (fd: FormData) => Promise<void>; id: string; value: string; options: string[] }) {
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={value} className="rounded-lg border border-espresso/15 px-2 py-1 text-xs">
        {options.map((o) => <option key={o} value={o}>{o.replace("_", " ")}</option>)}
      </select>
      <button type="submit" className="text-xs font-semibold text-clay underline">Save</button>
    </form>
  );
}
