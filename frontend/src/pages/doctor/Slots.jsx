import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { doctorApi } from '../../services/endpoints.js';
import { useAuth } from '../../context/AuthContext.jsx';

const ALL_DAYS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun'
];

const ALL_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '01:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM'
];

export default function Slots() {

  const { user } = useAuth();

  const [days, setDays] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  

  useEffect(() => {

    const fetchDoctor = async () => {

      try {

        if (!user?.id) return;

        console.log('Fetching doctor availability...');

        const d = await doctorApi.get(user.id);


        setDays(d.available_days || []);
        setSlots(d.available_slots || []);

      } catch (err) {

        console.log('FETCH ERROR:', err);

      }
    };

    fetchDoctor();

  }, [user?.id]);

  const toggle = (arr, setArr, value) => {

    if (arr.includes(value)) {
      setArr(arr.filter((x) => x !== value));
    } else {
      setArr([...arr, value]);
    }
  };

  const save = async () => {

    try {

      setLoading(true);

      console.log("Doctor user", user)

      await doctorApi.update(user.id, {
        available_days: days,
        available_slots: slots
      });

      toast.success('Availability saved');

      console.log('SAVE SUCCESS');

    } catch (err) {

      console.log('SAVE ERROR:', err);

      toast.error('Failed to save availability');

    } finally {

      setLoading(false);
    }
  };

  return (
    <div>

      <h1 className="text-2xl font-bold">
        Availability
      </h1>

      <div className="card p-6 mt-6 max-w-3xl">

        {/* WORKING DAYS */}
        <div className="font-semibold text-lg">
          Working Days
        </div>

        <div className="flex flex-wrap gap-3 mt-4">

          {ALL_DAYS.map((d) => (

            <button
              key={d}
              type="button"
              onClick={() => toggle(days, setDays, d)}
              className={`
                px-4 py-2 rounded-xl text-sm font-medium border transition
                ${
                  days.includes(d)
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'border-slate-300 dark:border-slate-700 hover:border-brand-500'
                }
              `}
            >
              {d}
            </button>
          ))}
        </div>

        {/* TIME SLOTS */}
        <div className="font-semibold text-lg mt-8">
          Time Slots
        </div>

        <div className="flex flex-wrap gap-3 mt-4">

          {ALL_SLOTS.map((s) => (

            <button
              key={s}
              type="button"
              onClick={() => toggle(slots, setSlots, s)}
              className={`
                px-4 py-2 rounded-xl text-sm font-medium border transition
                ${
                  slots.includes(s)
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'border-slate-300 dark:border-slate-700 hover:border-brand-500'
                }
              `}
            >
              {s}
            </button>
          ))}
        </div>

        {/* SAVE BUTTON */}
        <button
          onClick={save}
          disabled={loading}
          className="btn-primary mt-8"
        >
          {loading
            ? 'Saving...'
            : 'Save Availability'}
        </button>

      </div>
    </div>
  );
}