import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'Is Doc Flix free for patients?', a: 'Yes — searching and booking are free. You only pay the doctor\'s consultation fee.' },
  { q: 'Do I need an account to book?', a: 'A free account is required so doctors can confirm your appointment and you can manage it later.' },
  { q: 'Can I cancel or reschedule?', a: 'Yes, from your dashboard at any time before the appointment.' },
  { q: 'How are doctors verified?', a: 'We manually verify every doctor\'s credentials before approval.' },
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <h1 className="text-3xl font-bold">Frequently asked</h1>
      <div className="mt-6 space-y-2">
        {faqs.map((f, i) => (
          <div key={i} className="card overflow-hidden">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full text-left p-4 flex items-center justify-between">
              <span className="font-medium">{f.q}</span>
              <ChevronDown size={16} className={`transition ${open === i ? 'rotate-180' : ''}`}/>
            </button>
            {open === i && <div className="px-4 pb-4 text-sm text-slate-600 dark:text-slate-400">{f.a}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
