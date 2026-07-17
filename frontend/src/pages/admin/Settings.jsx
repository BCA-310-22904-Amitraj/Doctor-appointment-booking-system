export default function Settings() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="card p-6 mt-6 max-w-xl space-y-3">
        <div><label className="text-xs font-semibold text-slate-500">CLINIC OPENING HOURS</label><input className="input mt-1" defaultValue="Mon–Fri · 09:00 – 18:00"/></div>
        <div><label className="text-xs font-semibold text-slate-500">HOMEPAGE BANNER</label><input className="input mt-1" defaultValue="Book trusted doctors in minutes."/></div>
        <button className="btn-primary">Save settings</button>
      </div>
    </div>
  );
}
