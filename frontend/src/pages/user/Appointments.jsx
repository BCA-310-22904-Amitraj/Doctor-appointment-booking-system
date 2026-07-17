import { useEffect, useState } from 'react';
import { apptApi } from '../../services/endpoints.js';
import EmptyState from '../../components/EmptyState.jsx';
import {
  Calendar,
  X,
  Clock3
} from 'lucide-react';

import toast from 'react-hot-toast';
import { doctorApi } from '../../services/endpoints.js';  
const STATUS = {
  booked: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-brand-100 text-brand-700',
  cancelled: 'bg-rose-100 text-rose-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export default function Appointments() {

  const [appts, setAppts] = useState([]);

  const [open, setOpen] = useState(false);
  const [doctorData, setDoctorData] = useState(null);

const [availableDates, setAvailableDates] = useState([]);

  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    date: '',
    slot: '',
  });

  const load = () => {

    apptApi.list()
      .then((data) => {

        setAppts(data);

      })
      .catch(() => {

        setAppts([]);

      });

  };

  useEffect(() => {

    load();

  }, []);

  const cancel = async (id) => {

    try {

      await apptApi.cancel(id);

      toast.success('Appointment Cancelled');

      load();

    } catch {

      toast.error('Failed');

    }

  };
const openReschedule = async (a) => {

  setSelectedId(a.id);

  setOpen(true);

  try {

    const doctor =
      await doctorApi.get(a.doctor_id);

    setDoctorData(doctor);

    const nextDates = [];

    const today = new Date();

    for (let i = 0; i < 14; i++) {

      const date = new Date();

      date.setDate(today.getDate() + i);

      const shortDay =
        date.toLocaleDateString('en-US', {
          weekday: 'short'
        });

      if (
        doctor.available_days.includes(shortDay)
      ) {

        nextDates.push({
          date:
            date.toISOString().split('T')[0],
          day: shortDay
        });

      }

    }

    setAvailableDates(nextDates);

  } catch (err) {

    console.log(err);

  }

};

  const submitReschedule = async () => {

    try {

      await apptApi.reschedule(selectedId, form);

      toast.success('Appointment Rescheduled');

      setOpen(false);

      load();

    } catch {

      toast.error('Failed to reschedule');

    }

  };

  return (

    <div>

      <h1 className="text-2xl font-bold">
        My Appointments
      </h1>

      <div className="mt-6 space-y-3">

        {appts.length === 0 ? (

          <EmptyState
            icon={Calendar}
            title="No appointments yet"
            message="Book your first appointment from the Doctors page."
          />

        ) : (

          appts.map((a) => (

            <div
              key={a.id}
              className="card p-4 flex flex-wrap items-center gap-4"
            >

              <img
                src={
                  a.doctor_avatar ||
                  `https://i.pravatar.cc/100?u=${a.doctor_id}`
                }
                alt=""
                className="w-14 h-14 rounded-xl object-cover"
              />

              <div className="flex-1">

                <div className="font-semibold">
                  Dr. {a.doctor_name}
                </div>

                <div className="text-sm text-slate-500">
                  {a.specialization} • {a.clinic_name}
                </div>

              </div>

              <div className="text-sm">

                <div className="font-semibold">
                  {a.date}
                </div>

                <div className="text-xs text-slate-500">
                  {a.slot}
                </div>

              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                  STATUS[a.appointment_status] ||
                  'bg-slate-100 text-slate-700'
                }`}
              >
                {a.appointment_status}
              </span>

              {a.appointment_status !== 'cancelled' &&
               a.appointment_status !== 'completed' &&
               a.appointment_status !== 'rejected' && (

                <div className="flex gap-2">

                  <button
                    onClick={() => openReschedule(a)}
                    className="btn-ghost text-xs py-2 text-blue-600 flex items-center gap-1"
                  >
                    <Clock3 size={14} />
                    Reschedule
                  </button>

                  <button
                    onClick={() => cancel(a.id)}
                    className="btn-ghost text-xs py-2 text-rose-600 flex items-center gap-1"
                  >
                    <X size={14} />
                    Cancel
                  </button>

                </div>

              )}

            </div>

          ))

        )}

      </div>

      {open && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <div className="bg-white p-6 rounded-2xl w-full max-w-md">

            <h2 className="text-xl font-bold mb-4">
              Reschedule Appointment
            </h2>

            <div className="space-y-4">

              <div>

                <label className="text-sm font-medium">
                  Select Date
                </label>

              <select
  value={form.date}
  onChange={(e) =>
    setForm({
      ...form,
      date: e.target.value
    })
  }
  className="input mt-1"
>

  <option value="">
    Select Date
  </option>

  {availableDates.map((d) => (

    <option
      key={d.date}
      value={d.date}
    >
      {d.date} ({d.day})
    </option>

  ))}

</select>
              </div>

              <div>

                <label className="text-sm font-medium">
                  Select Time Slot
                </label>
<select
  value={form.slot}
  onChange={(e) =>
    setForm({
      ...form,
      slot: e.target.value
    })
  }
  className="input mt-1"
>

  <option value="">
    Select Time Slot
  </option>

  {doctorData?.available_slots?.map((slot) => (

    <option
      key={slot}
      value={slot}
    >
      {slot}
    </option>

  ))}

</select>
              </div>

              <div className="flex justify-end gap-2 pt-2">

                <button
                  onClick={() => setOpen(false)}
                  className="btn-secondary"
                >
                  Close
                </button>

                <button
                  onClick={submitReschedule}
                  className="btn-primary"
                >
                  Save Changes
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}