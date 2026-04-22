import Card from "../common/Card";

export default function StatCard({ title, value, accent = "text-blue-600", onClick }) {
  return (
    <button type="button" className="w-full text-left" onClick={onClick}>
      <Card>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className={`mt-2 text-3xl font-semibold ${accent}`}>{value}</p>
        <p className="mt-3 text-xs text-slate-400">Click to open details</p>
      </Card>
    </button>
  );
}
