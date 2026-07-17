import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Stethoscope } from 'lucide-react';
import { authApi } from '../services/endpoints';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    password: '',
    confirmPassword: ''
  });

  const submit = async (e) => {
    e.preventDefault();

    if (form.password.length < 6) {
      return toast.error(
        'Password must be at least 6 characters'
      );
    }

    if (form.password !== form.confirmPassword) {
      return toast.error(
        'Passwords do not match'
      );
    }

    try {
      setLoading(true);

      await authApi.resetPassword({
        token,
        password: form.password
      });

      toast.success(
        'Password reset successfully'
      );

      navigate('/login');

    } catch (e) {
      toast.error(
        e.response?.data?.error ||
        'Failed to reset password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4">
      <div className="card w-full max-w-md p-8">

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <Stethoscope size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              Reset Password
            </h1>

            <p className="text-sm text-slate-500">
              Create a new password for your account
            </p>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4"
        >

          <div>
            <label className="block text-sm font-medium mb-1">
              New Password
            </label>

            <div className="relative">
              <input
                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }
                value={form.password}
                onChange={(e) =>
                  setForm({
                    ...form,
                    password: e.target.value
                  })
                }
                className="input w-full pr-12"
                placeholder="Enter new password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Confirm Password
            </label>

            <div className="relative">
              <input
                type={
                  showConfirmPassword
                    ? 'text'
                    : 'password'
                }
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({
                    ...form,
                    confirmPassword: e.target.value
                  })
                }
                className="input w-full pr-12"
                placeholder="Confirm password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading
              ? 'Updating Password...'
              : 'Reset Password'}
          </button>

        </form>
      </div>
    </div>
  );
}