export function FormNotice({ error, notice }: { error?: string; notice?: string }) {
  if (!error && !notice) return null;
  return (
    <p role={error ? "alert" : "status"} className={`mt-6 rounded-xl p-4 text-sm leading-6 ${error ? "bg-red-50 text-red-800" : "bg-gold/10 text-espresso/80"}`}>
      {error || notice}
    </p>
  );
}
