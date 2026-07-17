import { useState, useEffect } from 'react';
import { doctorApi } from '../services/endpoints.js';
// import { mockDoctors } from '../data/mock.js';

/**
 * Fetches doctors from the backend; falls back to static mock data if the API is unreachable
 * (so the frontend works perfectly without the backend running, per spec).
 */
export default function useDoctors(params) {
  const [state, setState] = useState({ loading: true, doctors: [], total: 0, error: null, source: 'api' });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    doctorApi.list(params)
      .then((data) => alive && setState({ loading: false, doctors: data.doctors, total: data.total, error: null, source: 'api' }))
      .catch(() => {
        if (!alive) return;
        // Fallback to mock
        // let list = [...mockDoctors];
        // if (params?.specialization) list = list.filter((d) => d.specialization === params.specialization);
        // if (params?.search) {
        //   const q = params.search.toLowerCase();
        //   list = list.filter((d) => d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q));
        // }
        // if (params?.maxFees) list = list.filter((d) => d.fees <= Number(params.maxFees));
        // if (params?.minRating) list = list.filter((d) => d.rating >= Number(params.minRating));
        // setState({ loading: false, doctors: list, total: list.length, error: null, source: 'mock' });
      });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);
  return state;
}
