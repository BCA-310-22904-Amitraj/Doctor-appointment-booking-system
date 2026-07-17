import { useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal
} from 'lucide-react';

import useDoctors from '../hooks/useDoctors.js';
import DoctorCard from '../components/DoctorCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Skeleton from '../components/Skeleton.jsx';

export default function Doctors() {

  const [sp, setSp] = useSearchParams();

  const [filters, setFilters] = useState({
    search: sp.get('search') || '',
    specialization: sp.get('specialization') || '',
    maxFees: sp.get('maxFees') || '',
    minRating: sp.get('minRating') || '',
    page: Number(sp.get('page') || 1),
    limit: 12,
  });

  const SPECIALIZATIONS = [
    'General Physician',
    'Cardiologist',
    'Dermatologist',
    'Neurologist',
    'Orthopedic',
    'Pediatrician',
    'Gynecologist',
    'Psychiatrist',
    'ENT Specialist',
    'Ophthalmologist',
    'Dentist',
    'Urologist',
    'Oncologist',
    'Pulmonologist',
    'Gastroenterologist',
    'Nephrologist',
    'Endocrinologist',
    'Radiologist',
    'Sexologist',
    'Surgeon',
    'Plastic Surgeon',
    'Neurosurgeon',
    'Pathologist',
    'Anesthesiologist',
    'Rheumatologist',
    'Immunologist',
    'Allergist',
    'Hematologist',
    'Diabetologist',
    'Cosmetologist',
    'Physiotherapist',
    'Nutritionist',
    'Ayurvedic Doctor',
    'Homeopathic Doctor',
    'Veterinary Doctor',
    'Emergency Medicine Specialist',
    'Critical Care Specialist',
    'Infectious Disease Specialist',
    'Sports Medicine Specialist',
    'Pain Management Specialist',
    'Sleep Specialist',
    'Fertility Specialist',
    'Andrologist',
    'Hepatologist',
    'Neonatologist',
    'Geriatrician',
    'Occupational Therapist',
    'Speech Therapist',
    'Audiologist',
    'Clinical Psychologist'
  ];

  useEffect(() => {

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([k, v]) => {

      if (v && k !== 'limit') {
        params.set(k, v);
      }

    });

    setSp(params, {
      replace: true
    });

  }, [filters, setSp]);

const {
  doctors: allDoctors,
  loading,
  total
} = useDoctors(filters);

const doctors = allDoctors.filter((doctor) => {

  const matchSpecialization =
    !filters.specialization ||
    doctor.specialization.toLowerCase() ===
    filters.specialization.toLowerCase();

  const matchSearch =
    !filters.search ||
    doctor.name
      .toLowerCase()
      .includes(filters.search.toLowerCase()) ||
    doctor.clinic_name
      .toLowerCase()
      .includes(filters.search.toLowerCase());

  return (
    matchSpecialization &&
    matchSearch
  );

});

  const pages = Math.max(
    1,
    Math.ceil(total / filters.limit)
  );

  const set = (k, v) => {

    setFilters((f) => ({
      ...f,
      [k]: v,
      page: 1
    }));
  };

  return (

    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

      {/* HEADER */}
      <h1 className="text-3xl font-bold">
        Find a doctor
      </h1>

      <p className="text-slate-500 mt-1">
        Browse {total || 'our'} verified specialists.
      </p>

      <div className="mt-6 grid lg:grid-cols-[280px_1fr] gap-6">

        {/* SIDEBAR */}
        <aside className="card p-5 h-fit space-y-6 lg:sticky lg:top-20">

          {/* SEARCH */}
          <div className="space-y-3">

            <label className="text-xs font-semibold flex items-center gap-1 text-slate-500">
              <Search size={12}/>
              SEARCH
            </label>

            {/* TEXT SEARCH */}
            <input
  className="input"
  placeholder="Search doctor, clinic..."
  value={filters.search}
  onChange={(e) => {

    const value = e.target.value;

    console.log('SEARCH:', value);

    setFilters((f) => ({
      ...f,
      search: value,
      page: 1
    }));
  }}
/>

            {/* CATEGORY SEARCH */}
         <select
  className="input"
  value={filters.specialization}
  onChange={(e) => {

    const value = e.target.value;

   

    setFilters((f) => ({
      ...f,
      specialization: value,
      page: 1
    }));
  }}
>

  <option value="">
    Search by Specialization
  </option>

  {SPECIALIZATIONS.map((spec) => (

    <option
      key={spec}
      value={spec}
    >
      {spec}
    </option>

  ))}

</select>

          </div>

          {/* MAX FEES */}
          <div>

            <label className="text-xs font-semibold text-slate-500">
              MAX FEES
              (
              ₹{filters.maxFees || '5000'}
              )
            </label>

            <input
              type="range"
              min="100"
              max="5000"
              step="100"
              value={filters.maxFees || 5000}
              onChange={(e) =>
                set(
                  'maxFees',
                  e.target.value
                )
              }
              className="w-full mt-2 accent-brand-600"
            />

          </div>

          {/* MIN RATING */}
          <div>

            <label className="text-xs font-semibold text-slate-500">
              MIN RATING
            </label>

            <div className="flex flex-wrap gap-2 mt-2">

              {[0, 3, 4, 4.5].map((r) => (

                <button
                  key={r}
                  onClick={() =>
                    set('minRating', r)
                  }
                  className={`
                    px-3 py-1 rounded-lg text-xs border
                    ${
                      Number(filters.minRating) === r
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'border-slate-200 dark:border-slate-800'
                    }
                  `}
                >
                  {r === 0
                    ? 'Any'
                    : `${r}+`}
                </button>

              ))}

            </div>

          </div>

          {/* RESET */}
          <button
            onClick={() =>
              setFilters({
                search: '',
                specialization: '',
                maxFees: '',
                minRating: '',
                page: 1,
                limit: 12,
              })
            }
            className="btn-ghost w-full text-sm"
          >
            <SlidersHorizontal size={14}/>
            Reset Filters
          </button>

        </aside>

        {/* DOCTORS */}
        <div>

          {loading ? (

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

              {[...Array(6)].map((_, i) => (

                <Skeleton
                  key={i}
                  className="h-80"
                />

              ))}

            </div>

          ) : doctors.length === 0 ? (

            <EmptyState
              title="No doctors available"
              message="Try adjusting your filters or check back soon."
            />

          ) : (

            <>

              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

                {doctors.map((d) => (

                  <DoctorCard
                    key={d.id}
                    doctor={d}
                  />

                ))}

              </div>

              {/* PAGINATION */}
              {pages > 1 && (

                <div className="flex items-center justify-center gap-2 mt-8">

                  {Array.from({
                    length: pages
                  }).map((_, i) => (

                    <button
                      key={i}
                      onClick={() =>
                        set('page', i + 1)
                      }
                      className={`
                        w-10 h-10 rounded-xl text-sm transition
                        ${
                          filters.page === i + 1
                            ? 'bg-brand-600 text-white'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                        }
                      `}
                    >
                      {i + 1}
                    </button>

                  ))}

                </div>

              )}

            </>

          )}

        </div>

      </div>

    </div>
  );
}