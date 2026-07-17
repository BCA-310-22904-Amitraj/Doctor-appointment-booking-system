import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { doctorApi } from '../../services/endpoints.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Profile() {

  const { user } = useAuth();

  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);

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

    if (user?.id) {

      doctorApi
        .get(user.id)
        .then(setForm)
        .catch(() => {});

    }

  }, [user?.id]);

  const save = async (e) => {

    e.preventDefault();

    // Name validation
    if (!form.name || !/^[A-Za-z\s]+$/.test(form.name)) {
      return toast.error('Enter valid name');
    }

    // Phone validation
    if (!form.phone || !/^[0-9]{10}$/.test(form.phone)) {
      return toast.error('Phone number must be 10 digits');
    }

    // Email validation
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return toast.error('Enter valid email address');
    }

    // Specialization validation
    if (!form.specialization || form.specialization.length < 3) {
      return toast.error('Enter valid specialization');
    }

    // Education validation
    if (!form.education || form.education.length < 2) {
      return toast.error('Enter valid education');
    }

    // Experience validation
    if (
      form.experience === undefined ||
      form.experience < 0 ||
      form.experience > 60
    ) {
      return toast.error('Enter valid experience');
    }

    // Fees validation
    if (
      form.fees === undefined ||
      form.fees < 0
    ) {
      return toast.error('Enter valid consultation fees');
    }

    // Location validation
    if (!form.location || form.location.length < 2) {
      return toast.error('Enter valid location');
    }

    // Clinic validation
    if (!form.clinic_name || form.clinic_name.length < 2) {
      return toast.error('Enter valid clinic name');
    }

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append('name', form.name || '');
      formData.append('phone', form.phone || '');
      formData.append('email', form.email || '');
      formData.append('specialization', form.specialization || '');
      formData.append('education', form.education || '');
      formData.append('experience', form.experience || 0);
      formData.append('clinic_name', form.clinic_name || '');
      formData.append('location', form.location || '');
      formData.append('fees', form.fees || 0);
      formData.append('about', form.about || '');

      // Upload image file
      if (form.avatarFile) {
        formData.append('avatar', form.avatarFile);
      }


      console.log('Doctor Id:',user.id)

      await doctorApi.update(user.id, formData);

      toast.success('Profile saved successfully');

    } catch (err) {

      console.log(err);

      toast.error('Failed to save profile');

    } finally {

      setLoading(false);

    }

  };

  return (

    <div>

      <h1 className="text-2xl font-bold">
        My profile
      </h1>

      <form
        onSubmit={save}
        className="card p-6 mt-6 max-w-2xl grid sm:grid-cols-2 gap-3"
      >

        {/* Name */}
        <input
          className="input"
          placeholder="Name"
          value={form.name || ''}
          onChange={(e) =>
            setForm({
              ...form,
              name: e.target.value
            })
          }
        />

        {/* Phone */}
        <input
          className="input"
          type="tel"
          maxLength={10}
          placeholder="Phone Number"
          value={form.phone || ''}
          onChange={(e) =>
            setForm({
              ...form,
              phone: e.target.value.replace(/\D/g, '')
            })
          }
        />

        {/* Avatar Upload */}
        <div className="sm:col-span-2">

          {form.avatar && (
            <img
              src={form.avatar}
              alt="avatar"
              className="w-28 h-28 rounded-full object-cover border mb-3"
            />
          )}

          <input
            type="file"
            accept="image/*"
            className="input"
            onChange={(e) =>
              setForm({
                ...form,
                avatarFile: e.target.files[0]
              })
            }
          />

        </div>

        {/* Specialization */}
      {/* Specialization */}
<select
  className="input"
  value={form.specialization || ''}
  onChange={(e) =>
    setForm({
      ...form,
      specialization: e.target.value
    })
  }
>

  <option value="">
    Select Specialization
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
        {/* Education */}
        <input
          className="input"
          placeholder="Education"
          value={form.education || ''}
          onChange={(e) =>
            setForm({
              ...form,
              education: e.target.value
            })
          }
        />

        {/* Experience */}
        <input
          className="input"
          type="number"
          placeholder="Years of experience"
          value={form.experience || ''}
          onChange={(e) =>
            setForm({
              ...form,
              experience: Number(e.target.value)
            })
          }
        />

        {/* Clinic */}
        <input
          className="input"
          placeholder="Clinic name"
          value={form.clinic_name || ''}
          onChange={(e) =>
            setForm({
              ...form,
              clinic_name: e.target.value
            })
          }
        />

        {/* Location */}
        <input
          className="input"
          placeholder="Location"
          value={form.location || ''}
          onChange={(e) =>
            setForm({
              ...form,
              location: e.target.value
            })
          }
        />

        {/* Fees */}
        <input
          className="input"
          type="number"
          placeholder="Consultation fees"
          value={form.fees || ''}
          onChange={(e) =>
            setForm({
              ...form,
              fees: Number(e.target.value)
            })
          }
        />

        {/* About */}
        <textarea
          className="input sm:col-span-2"
          rows={3}
          placeholder="About"
          value={form.about || ''}
          onChange={(e) =>
            setForm({
              ...form,
              about: e.target.value
            })
          }
        />

        {/* Submit */}
        <button
          disabled={loading}
          className="btn-primary sm:col-span-2"
        >
          {loading ? 'Saving...' : 'Save profile'}
        </button>

      </form>

    </div>

  );

}