import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Stethoscope } from 'lucide-react';
import { authApi } from '../services/endpoints';

export default function ForgetPassword() {
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');

  const submit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await authApi.forgotPassword(email);
console.log(res.data);
      toast.success(
        'Password reset link has been sent to your email.'
      );

      setEmail('');

    } catch (e) {
      toast.error(
        e.response?.data?.error ||
        'Failed to send reset link'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] grid place-items-center px-4 py-10">
      <div className="card w-full max-w-md p-8">

        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white">
            <Stethoscope size={18} />
          </span>

          Forget Password
        </div>

        <p className="text-sm text-slate-500 mt-2">
          Enter your registered email address.
          We'll send you a password reset link.
        </p>

        <form
          onSubmit={submit}
          className="mt-6 space-y-4"
        >
          <input
            className="input w-full"
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading
              ? 'Sending...'
              : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link
            to="/login"
            className="text-brand-600 hover:underline text-sm"
          >
            Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
}