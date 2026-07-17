import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { Stethoscope } from 'lucide-react';

export default function Signup() {
  const { signup, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'user'
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // Validate field instantly
 const validateField = (name, value) => {
  switch (name) {

    // NAME VALIDATION
    case 'name':
      if (!value.trim()) {
        return 'Name is required';
      }

      // Only alphabets and spaces
      if (!/^[A-Za-z\s]+$/.test(value)) {
        return 'Name should contain only letters';
      }

      if (value.trim().length < 2) {
        return 'Name must be at least 2 characters';
      }

      return '';



    // EMAIL VALIDATION
    case 'email':
      if (!value) {
        return 'Email is required';
      }

      // Proper email format
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Enter valid email address';
      }

      return '';



    // PHONE VALIDATION
    case 'phone':
      if (!value) {
        return 'Phone number is required';
      }

      // Only numbers allowed
      if (!/^[0-9]+$/.test(value)) {
        return 'Phone number should contain only numbers';
      }

      // Exactly 10 digits
      if (value.length !== 10) {
        return 'Phone number must be 10 digits';
      }

      return '';



    // PASSWORD VALIDATION
    case 'password':
      if (!value) {
        return 'Password is required';
      }



      if (
        !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(value)
      ) {
        return 'Password must contain uppercase, lowercase, number & special character';
      }

      return '';

    default:
      return '';
  }
};

  // Validate all fields
  const validateForm = () => {
    const newErrors = {};

    Object.keys(form).forEach((key) => {
      const error = validateField(key, form[key]);
      if (error) newErrors[key] = error;
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Show initial helper validation
  useEffect(() => {
    validateForm();
  }, []);

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });

    setTouched({
      ...touched,
      [field]: true
    });

    setErrors({
      ...errors,
      [field]: validateField(field, value)
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors');
      return;
    }

    try {
      const u = await signup(form);

      toast.success(`Welcome ${u.name}!`);

      navigate(
        u.role === 'doctor'
          ? '/doctor'
          : '/dashboard',
        { replace: true }
      );
    } catch (e) {
      toast.error(
        e.response?.data?.error || 'Signup failed'
      );
    }
  };

  return (
    <div className="min-h-[80vh] grid place-items-center px-4 py-10">
      <div className="card w-full max-w-md p-8">

        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white">
            <Stethoscope size={18} />
          </span>
          Create your account
        </div>

        <p className="text-sm text-slate-500 mt-1">
          Fill all details to continue
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">

          {/* Role Buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, role: 'user' })
              }
              className={`flex-1 py-2 rounded-xl border ${
                form.role === 'user'
                  ? 'bg-brand-600 text-white'
                  : 'border-slate-300'
              }`}
            >
              I am a Patient
            </button>

            <button
              type="button"
              onClick={() =>
                setForm({ ...form, role: 'doctor' })
              }
              className={`flex-1 py-2 rounded-xl border ${
                form.role === 'doctor'
                  ? 'bg-brand-600 text-white'
                  : 'border-slate-300'
              }`}
            >
              I am a Doctor
            </button>
          </div>

          {/* Name */}
          <div>
            <input
              className={`input ${
                errors.name && touched.name
                  ? 'border-red-500'
                  : ''
              }`}
              placeholder="Full Name"
              value={form.name}
              onChange={(e) =>
                handleChange('name', e.target.value)
              }
            />

            {touched.name && errors.name && (
              <p className="text-red-500 text-xs mt-1">
                {errors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <input
              type="email"
              className={`input ${
                errors.email && touched.email
                  ? 'border-red-500'
                  : ''
              }`}
              placeholder="Email Address"
              value={form.email}
              onChange={(e) =>
                handleChange('email', e.target.value)
              }
            />

            {touched.email && errors.email && (
              <p className="text-red-500 text-xs mt-1">
                {errors.email}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <input
              className={`input ${
                errors.phone && touched.phone
                  ? 'border-red-500'
                  : ''
              }`}
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) =>
                handleChange('phone', e.target.value)
              }
            />

            {touched.phone && errors.phone && (
              <p className="text-red-500 text-xs mt-1">
                {errors.phone}
              </p>
            )}
          </div>

          {/* Password */}
        <div className="relative">
  <input
    type={showPassword ? 'text' : 'password'}
    className={`input pr-16 ${
      errors.password && touched.password
        ? 'border-red-500'
        : ''
    }`}
    placeholder="Password"
    value={form.password}
    onChange={(e) =>
      handleChange('password', e.target.value)
    }
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-brand-600 font-medium"
  >
    {showPassword ? 'Hide' : 'Show'}
  </button>

  {touched.password && errors.password && (
    <p className="text-red-500 text-xs mt-1">
      {errors.password}
    </p>
  )}
</div>
          <button
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading
              ? 'Creating Account...'
              : 'Create Account'}
          </button>
        </form>

        <p className="text-sm text-slate-500 mt-4 text-center">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-brand-600 font-medium"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}