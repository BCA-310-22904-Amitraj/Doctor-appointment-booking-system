import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Star, MapPin, Briefcase, GraduationCap, Building2, Calendar as CalIcon, IndianRupee, CreditCard, Wallet, User, Phone, MapPin as MapPinIcon, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  doctorApi,
  apptApi,
  reviewApi,
  paymentApi
} from '../services/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import Skeleton from '../components/Skeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';


console.log(window.Razorpay);
console.log(import.meta.env.VITE_RAZORPAY_KEY_ID);


function nextDays(n = 7) {
  const out = [];

  // start from tomorrow
  for (let i = 1; i <= n; i++) {
    const d = new Date();

    d.setDate(d.getDate() + i);

    out.push({
      iso: d.toISOString().slice(0, 10),
      day: d.toLocaleDateString(undefined, {
        weekday: 'short',
      }),
      num: d.getDate(),
    });
  }

  return out;
}

export default function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
const [date, setDate] = useState(nextDays(7)[0].iso);
  const [slot, setSlot] = useState('');
  const [booking, setBooking] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [patientDetails, setPatientDetails] = useState({
  name: '',
  age: '',
  mobile: '',
  address: '',
  reason_to_visit: ''
});

  useEffect(() => {
    // Pre-fill user details if available
    if (user) {
      setPatientDetails(prev => ({
        ...prev,
        name: user.name || '',
        mobile: user.mobile || '',
      }));
    }
    
    setLoading(true);
    doctorApi.get(id)
      .then((d) => setDoctor(d))
      .catch(() => setDoctor(null))
      .finally(() => setLoading(false));
    reviewApi.list(id).then(setReviews).catch(() => setReviews([]));
  }, [id, user]);

  const handleBookClick = () => {
    if (!user) { 
      toast.error('Please sign in to book'); 
      return navigate('/login'); 
    }
    if (user.role !== 'user') {
      return toast.error('Only patients can book');
    }
    if (!slot) {
      return toast.error('Select a time slot');
    }
    setShowPaymentModal(true);
  };

 const processBooking = async () => {

  if (!patientDetails.name.trim()) {
    return toast.error('Please enter patient name');
  }

  if (!patientDetails.reason_to_visit.trim()) {
    return toast.error('Please enter reason for visit');
  }

  if (
    !patientDetails.age ||
    patientDetails.age < 1 ||
    patientDetails.age > 120
  ) {
    return toast.error('Please enter valid age');
  }

  if (
    !/^[6-9]\d{9}$/.test(patientDetails.mobile)
  ) {
    return toast.error(
      'Please enter valid mobile number'
    );
  }

  if (!patientDetails.address.trim()) {
    return toast.error('Please enter address');
  }

  try {

    setBooking(true);

    /*
      OFFLINE PAYMENT
    */

    if (paymentMethod === 'clinic') {

      await apptApi.book({

        doctor_id: doctor.id,

        date,

        slot,

        payment_method: 'offline',

        payment_status: 'pending_at_clinic',

        patient_details: patientDetails,

        reason_to_visit:
          patientDetails.reason_to_visit,
          amount: doctor.fees
      });

      toast.success(
        'Appointment booked successfully'
      );

      navigate('/dashboard/appointments');

      return;
    }

    /*
      ONLINE PAYMENT
    */

    if (paymentMethod === 'online') {

      console.log(
        'Creating Razorpay order...'
      );

      const order =
        await paymentApi.createOrder({
          amount: doctor.fees
        });

      console.log(order);

      const options = {

        key:
          import.meta.env
            .VITE_RAZORPAY_KEY_ID,

        amount: order.amount,

        currency: order.currency,

        name: 'DocFlix',

        description:
          'Doctor Appointment Booking',

        order_id: order.id,

        prefill: {
          name: patientDetails.name,
          contact: patientDetails.mobile
        },

        theme: {
          color: '#2563eb'
        },

        handler: async function (
          response
        ) {

          try {

            await paymentApi.verifyPayment({

              razorpay_order_id:
                response.razorpay_order_id,

              razorpay_payment_id:
                response.razorpay_payment_id,

              razorpay_signature:
                response.razorpay_signature,

              doctor_id: doctor.id,

              amount: doctor.fees,

              appointmentData: {

                date,

                slot,

                patient_name:
                  patientDetails.name,

                patient_age:
                  patientDetails.age,

                patient_mobile:
                  patientDetails.mobile,

                patient_address:
                  patientDetails.address,

                reason_to_visit:
                  patientDetails.reason_to_visit,
                  amount: doctor.fees
              }
            });

            toast.success(
              'Payment successful'
            );

            navigate(
              '/dashboard/appointments'
            );

          } catch (err) {

            console.log(err);

            toast.error(
              err.response?.data?.error ||
              'Payment verification failed'
            );
          }
        },

        modal: {
          ondismiss() {
            toast(
              'Payment cancelled'
            );
          }
        }
      };

      if (!window.Razorpay) {
        return toast.error(
          'Razorpay SDK not loaded'
        );
      }

      const razorpay =
        new window.Razorpay(options);

      razorpay.open();
    }

  } catch (e) {

    console.log(
      'BOOKING ERROR =>',
      e
    );

    console.log(
      'RESPONSE =>',
      e.response
    );

    console.log(
      'DATA =>',
      e.response?.data
    );

    toast.error(
      e.response?.data?.error ||
      e.message ||
      'Booking failed'
    );

  } finally {

    setBooking(false);
  }
};

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await reviewApi.create({ doctor_id: doctor.id, ...newReview });
      toast.success('Review submitted');
      reviewApi.list(id).then(setReviews);
      setNewReview({ rating: 5, comment: '' });
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto p-6"><Skeleton className="h-64"/></div>;
  if (!doctor) return <div className="max-w-5xl mx-auto p-10"><EmptyState title="Doctor not found" /></div>;

  const days = nextDays(7);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
        <div className="grid md:grid-cols-[280px_1fr]">
          <img src={doctor.avatar} alt={doctor.name} className="w-full h-64 md:h-full object-cover"/>
          <div className="p-6">
            <span className="chip">{doctor.specialization}</span>
            <h1 className="text-2xl font-bold mt-2">{doctor.name}</h1>
            <div className="flex items-center gap-1 text-amber-500 mt-1 text-sm">
              <Star size={14} className="fill-amber-400"/> {doctor.rating} · {doctor.reviews_count || 0} reviews
            </div>
            <p className="mt-3 text-slate-600 dark:text-slate-300">{doctor.about}</p>
            <div className="grid sm:grid-cols-2 gap-3 mt-5 text-sm">
              <div className="flex items-center gap-2"><GraduationCap size={16} className="text-brand-600"/> {doctor.education}</div>
              <div className="flex items-center gap-2"><Briefcase size={16} className="text-brand-600"/> {doctor.experience}+ years</div>
              <div className="flex items-center gap-2"><Building2 size={16} className="text-brand-600"/> {doctor.clinic_name}</div>
              <div className="flex items-center gap-2"><MapPin size={16} className="text-brand-600"/> {doctor.location}</div>
              <div className="flex items-center gap-2"><IndianRupee size={16} className="text-brand-600"/> {doctor.fees} consultation</div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6 mt-6">
        <div className="card p-6">
          <h2 className="font-semibold flex items-center gap-2"><CalIcon size={18}/> Book an appointment</h2>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {days.map((d) => (
              <button key={d.iso} onClick={() => { setDate(d.iso); setSlot(''); }}
                className={`flex-shrink-0 w-16 py-3 rounded-xl text-center text-sm border ${date === d.iso ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 dark:border-slate-800'}`}>
                <div className="text-xs opacity-80">{d.day}</div>
                <div className="font-bold text-lg">{d.num}</div>
              </button>
            ))}
          </div>
          {doctor.available_slots?.length ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4">
              {doctor.available_slots.map((s) => (
                <button key={s} onClick={() => setSlot(s)}
                  className={`py-2 rounded-lg text-sm border ${slot === s ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 dark:border-slate-800 hover:border-brand-400'}`}>
                  {s}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 mt-4">No slots configured by this doctor yet.</p>
          )}
          <button onClick={handleBookClick} disabled={booking || !doctor.available_slots?.length} className="btn-primary w-full mt-5">
            {booking ? 'Processing...' : `Proceed to Book · ₹${doctor.fees}`}
          </button>
          {!user && <p className="text-xs text-center text-slate-500 mt-2">You'll be asked to sign in.</p>}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold">Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500 mt-2">No reviews yet.</p>
          ) : (
            <ul className="mt-3 space-y-3 max-h-64 overflow-auto">
              {Array.isArray(reviews) && reviews.map((r) => (
                <li key={r.id} className="border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                  <div className="flex items-center gap-2 text-sm font-medium">{r.user_name}
                    <span className="ml-auto flex text-amber-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={12} className="fill-amber-400"/>)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
          {user?.role === 'user' && (
            <form onSubmit={submitReview} className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex gap-1">
                {[1,2,3,4,5].map((n) => (
                  <button type="button" key={n} onClick={() => setNewReview((r) => ({ ...r, rating: n }))}>
                    <Star size={20} className={n <= newReview.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                  </button>
                ))}
              </div>
              <textarea className="input mt-2 text-sm" rows={2} placeholder="Share your experience…"
                        value={newReview.comment} onChange={(e) => setNewReview((r) => ({ ...r, comment: e.target.value }))}/>

              <button className="btn-primary w-full mt-2 text-sm py-2">Submit review</button>
            </form>
          )}
        </div>
      </div>

      {/* Payment & Patient Details Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4">Confirm Appointment</h3>
              
              {/* Appointment Summary */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 mb-6">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Doctor:</span> {doctor.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  <span className="font-semibold">Date & Time:</span> {date} at {slot}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  <span className="font-semibold">Consultation Fee:</span> ₹{doctor.fees}
                </p>
              </div>

              {/* Patient Details Form */}
              <div className="mb-6">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <User size={18} />
                  Patient Details
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={patientDetails.name}
                      onChange={(e) => setPatientDetails({...patientDetails, name: e.target.value})}
                      className="input w-full"
                      placeholder="Enter patient's full name"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Age *</label>
                      <input
                        type="number"
                        value={patientDetails.age}
                        onChange={(e) => setPatientDetails({...patientDetails, age: e.target.value})}
                        className="input w-full"
                        placeholder="Age"
                        min="1"
                        max="120"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Mobile Number *</label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600">
                          +91
                        </span>
                        <input
                          type="tel"
                          value={patientDetails.mobile}
                          onChange={(e) => setPatientDetails({...patientDetails, mobile: e.target.value})}
                          className="input rounded-l-none w-full"
                          placeholder="9876543210"
                          maxLength="10"
                          pattern="[6-9][0-9]{9}"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Address *</label>
                    <textarea
                      value={patientDetails.address}
                      onChange={(e) => setPatientDetails({...patientDetails, address: e.target.value})}
                      className="input w-full"
                      rows="3"
                      placeholder="Enter complete address"
                    />
                  </div>
                  
                        <div>
  <label className="block text-sm font-medium mb-1">
    Reason For Visit *
  </label>

  <textarea
    value={patientDetails.reason_to_visit}
    onChange={(e) =>
      setPatientDetails({
        ...patientDetails,
        reason_to_visit: e.target.value
      })
    }
    className="input w-full"
    rows="3"
    placeholder="Describe your symptoms or reason for consultation"
  />
</div>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="mb-6">
                <h4 className="font-semibold mb-3">Payment Method *</h4>
                <div className="space-y-3">
                  <button
                    onClick={() => setPaymentMethod('clinic')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-3 ${
                      paymentMethod === 'clinic' 
                        ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' 
                        : 'border-slate-200 dark:border-slate-700 hover:border-brand-400'
                    }`}
                  >
                    <Wallet size={24} className="text-brand-600" />
                    <div className="flex-1">
                      <p className="font-semibold">Pay at Clinic</p>
                      <p className="text-xs text-slate-500">Pay directly at the clinic counter</p>
                    </div>
                    {paymentMethod === 'clinic' && (
                      <div className="w-2 h-2 rounded-full bg-brand-600"></div>
                    )}
                  </button>

                  <button
                    onClick={() => setPaymentMethod('online')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-3 ${
                      paymentMethod === 'online' 
                        ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' 
                        : 'border-slate-200 dark:border-slate-700 hover:border-brand-400'
                    }`}
                  >
                    <Wallet size={24} className="text-brand-600" />
                    <div className="flex-1">
                      <p className="font-semibold">Pay Online</p>
                      <p className="text-xs text-slate-500">Pay securely through our online payment gateway</p>
                    </div>
                    {paymentMethod === 'online' && (
                      <div className="w-2 h-2 rounded-full bg-brand-600"></div>
                    )}
                  </button>

                
                    
              
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentMethod(null);
                    setPatientDetails({
                      name: user?.name || '',
                      age: '',
                      mobile: user?.mobile || '',
                      address: '',
                      reason_to_visit: ''
                    });
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={processBooking}
                  disabled={!paymentMethod || booking}
                  className="flex-1 btn-primary py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Processing...' : `Confirm & ${paymentMethod === 'online' ? 'Pay' : 'Book'}`}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}