export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
      <h1 className="text-4xl font-bold">About Doc Flix</h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
        We connect patients with trusted doctors and make booking healthcare appointments
        as simple as booking a ride. Founded by clinicians and engineers, Doc Flix is
        built on transparent ratings, instant confirmation, and a relentless focus on the
        patient experience.
      </p>
      <div className="grid sm:grid-cols-3 gap-6 mt-10">
        {[
          { n: '50,000+', l: 'Patients' },
          { n: '2,400+', l: 'Verified doctors' },
          { n: '12 cities', l: 'And growing' },
        ].map((s) => (
          <div key={s.l} className="card p-6 text-center">
            <div className="text-3xl font-bold text-brand-600">{s.n}</div>
            <div className="text-sm text-slate-500 mt-1">{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
