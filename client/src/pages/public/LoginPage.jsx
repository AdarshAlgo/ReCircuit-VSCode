import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Recycle, Lock, Mail, ArrowRight, ShieldCheck, Building2, User } from 'lucide-react';
import { Alert } from '../../components/common/Alert';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      const data = await login({ email, password });
      const role = data.user.role;

      if (from) {
        navigate(from, { replace: true });
      } else if (role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (role === 'center') {
        navigate('/center', { replace: true });
      } else {
        navigate('/citizen', { replace: true });
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || err.message || 'Login failed. Please check credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoFill = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setErrorMsg('');
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-forest-700 flex items-center justify-center text-white mx-auto shadow-md shadow-teal-700/20">
            <Recycle className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Sign In to ReCircuit
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter your credentials to access your dashboard and manage e-waste operations
          </p>
        </div>

        {/* Demo Credentials Quick-Fill Cards */}
        <div className="bg-slate-100/80 dark:bg-slate-800/80 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <p className="font-semibold text-slate-700 dark:text-slate-300 text-[11px] uppercase tracking-wider">
            Quick Demo Accounts (Evaluation):
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickDemoFill('resident@recircuit.in')}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 text-left transition-colors flex flex-col items-center text-center shadow-2xs"
            >
              <User className="w-4 h-4 text-teal-600 mb-1" />
              <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200">Resident</span>
              <span className="text-[9px] text-slate-400">Sachin T.</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill('greenvalley@recircuit.in')}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 text-left transition-colors flex flex-col items-center text-center shadow-2xs"
            >
              <Building2 className="w-4 h-4 text-blue-600 mb-1" />
              <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200">Center</span>
              <span className="text-[9px] text-slate-400">Virat Kohli</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill('admin@recircuit.in')}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 text-left transition-colors flex flex-col items-center text-center shadow-2xs"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600 mb-1" />
              <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200">Admin</span>
              <span className="text-[9px] text-slate-400">MS Dhoni</span>
            </button>
          </div>
        </div>

        {errorMsg && <Alert type="error" message={errorMsg} onClose={() => setErrorMsg('')} />}

        {/* Login Form */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 shadow-md shadow-teal-700/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-semibold text-teal-600 hover:text-teal-700">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
