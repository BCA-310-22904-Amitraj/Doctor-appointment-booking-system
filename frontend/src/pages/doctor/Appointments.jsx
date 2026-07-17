import { useEffect, useState } from 'react';
import { apptApi } from '../../services/endpoints.js';
import EmptyState from '../../components/EmptyState.jsx';
import {
  Calendar,
  Check,
  X,
  CheckCheck,
  Clock,
  CalendarCheck,
  CalendarDays,
  Filter,
  Search,
  ChevronDown,
  Users,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Appointments() {
  const [appts, setAppts] = useState([]);
  const [filteredAppts, setFilteredAppts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Filter states
  const [filterType, setFilterType] = useState('all'); // all, today, future, pending, completed, cancelled
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    future: 0,
    pending: 0,
    booked: 0,
    completed: 0,
    cancelled: 0
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await apptApi.list();
      setAppts(data || []);
      calculateStats(data || []);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Calculate statistics
  const calculateStats = (data) => {
    const today = new Date().toISOString().split('T')[0];
    
    const todayAppts = data.filter(a => a.date === today);
    const futureAppts = data.filter(a => a.date > today);
    const pendingAppts = data.filter(a => a.appointment_status === 'pending');
    const bookedAppts = data.filter(a => a.appointment_status === 'booked');
    const completedAppts = data.filter(a => a.appointment_status === 'completed');
    const cancelledAppts = data.filter(a => a.appointment_status === 'cancelled');

    setStats({
      total: data.length,
      today: todayAppts.length,
      future: futureAppts.length,
      pending: pendingAppts.length,
      booked: bookedAppts.length,
      completed: completedAppts.length,
      cancelled: cancelledAppts.length
    });
  };

  // Filter and search appointments
  useEffect(() => {
    let filtered = [...appts];

    // Apply status/date filters
    const today = new Date().toISOString().split('T')[0];
    
    switch (filterType) {
      case 'today':
        filtered = filtered.filter(a => a.date === today);
        break;
      case 'future':
        filtered = filtered.filter(a => a.date > today);
        break;
      case 'pending':
        filtered = filtered.filter(a => a.appointment_status === 'pending');
        break;
      case 'booked':
        filtered = filtered.filter(a => a.appointment_status === 'booked');
        break;
      case 'completed':
        filtered = filtered.filter(a => a.appointment_status === 'completed');
        break;
      case 'cancelled':
        filtered = filtered.filter(a => a.appointment_status === 'cancelled');
        break;
      default:
        break;
    }

    // Apply search
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(a => 
        a.patient_name?.toLowerCase().includes(search) ||
        a.patient_mobile?.includes(search) ||
        a.patient_address?.toLowerCase().includes(search) ||
        a.reason_to_visit?.toLowerCase().includes(search)
      );
    }

    setFilteredAppts(filtered);
  }, [appts, filterType, searchTerm]);

  // UPDATE STATUS
  const setStatus = async (id, status) => {
    try {
      await apptApi.update(id, {
        appointment_status: status
      });
      toast.success('Appointment updated');
      await load();
    } catch {
      toast.error('Failed to update');
    }
  };

  // TOGGLE DETAILS
  const toggleDetails = (id) => {
    setSelectedId(selectedId === id ? null : id);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilterType('all');
    setSearchTerm('');
    setShowFilters(false);
  };

  const safeAppts = Array.isArray(filteredAppts) ? filteredAppts : [];

  // Stat cards data
  const statCards = [
    {
      id: 'total',
      label: 'Total Appointments',
      value: stats.total,
      icon: Calendar,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
      iconColor: 'text-blue-600'
    },
    {
      id: 'today',
      label: "Today's Appointments",
      value: stats.today,
      icon: CalendarCheck,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      iconColor: 'text-emerald-600'
    },
    {
      id: 'future',
      label: 'Future Appointments',
      value: stats.future,
      icon: CalendarDays,
      color: 'bg-purple-50 text-purple-600 border-purple-200',
      iconColor: 'text-purple-600'
    },
    {
      id: 'pending',
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600 border-amber-200',
      iconColor: 'text-amber-600'
    },
    {
      id: 'booked',
      label: 'Booked',
      value: stats.booked,
      icon: Check,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      iconColor: 'text-indigo-600'
    },
    {
      id: 'completed',
      label: 'Completed',
      value: stats.completed,
      icon: CheckCheck,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      iconColor: 'text-emerald-600'
    },
    {
      id: 'cancelled',
      label: 'Cancelled',
      value: stats.cancelled,
      icon: X,
      color: 'bg-rose-50 text-rose-600 border-rose-200',
      iconColor: 'text-rose-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header with title and stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Appointments Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage and track all patient appointments
          </p>
        </div>
        <button
          onClick={load}
          className="btn-primary text-sm py-2 px-4"
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const isActive = filterType === stat.id;
          const isClickable = stat.id !== 'total';
          
          return (
            <div
              key={stat.id}
              onClick={() => isClickable && setFilterType(filterType === stat.id ? 'all' : stat.id)}
              className={`
                relative p-3 rounded-xl border-2 transition-all cursor-pointer
                ${stat.color}
                ${isActive ? 'ring-2 ring-offset-2 ring-blue-500 border-blue-500' : ''}
                ${isClickable ? 'hover:scale-105 hover:shadow-md' : 'cursor-default'}
                ${loading ? 'opacity-50' : ''}
              `}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${stat.iconColor}`} />
                <div>
                  <p className="text-lg font-bold">{stat.value}</p>
                  <p className="text-xs font-medium opacity-75">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-xl border shadow-sm">
        <div className="flex-1 w-full sm:w-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name, phone, or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-slate-50 dark:bg-slate-700"
          />
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary text-sm py-2 px-4 flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          
          {(filterType !== 'all' || searchTerm) && (
            <button
              onClick={clearFilters}
              className="btn-secondary text-sm py-2 px-4"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Active Filters Display */}
      {(filterType !== 'all' || searchTerm) && (
        <div className="flex flex-wrap gap-2 items-center text-sm">
          <span className="text-slate-500 dark:text-slate-400">Active filters:</span>
          {filterType !== 'all' && (
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </span>
          )}
          {searchTerm && (
            <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">
              Search: {searchTerm}
            </span>
          )}
          <span className="text-slate-500 dark:text-slate-400 ml-2">
            ({safeAppts.length} results)
          </span>
        </div>
      )}

      {/* Appointments List */}
      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
            <p className="mt-4 text-slate-500 dark:text-slate-400">Loading appointments...</p>
          </div>
        ) : safeAppts.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title={filterType !== 'all' ? `No ${filterType} appointments found` : "No appointments yet"}
            description={filterType !== 'all' ? "Try adjusting your filters or search terms" : "New appointments will appear here"}
          />
        ) : (
          safeAppts.map((a) => (
            <div
              key={a.id}
              className="card p-4 hover:shadow-md transition-shadow"
            >
              {/* TOP SECTION */}
              <div className="flex flex-wrap items-center gap-3">
                {/* PATIENT INFO */}
                <div className="flex-1 min-w-[150px]">
                  <div className="font-medium text-slate-800 dark:text-white">
                    {a.patient_name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {a.patient_mobile || 'No phone'}
                  </div>
                </div>

                {/* DATE */}
                <div className="text-sm min-w-[100px]">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">
                    {a.date}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {a.slot}
                  </div>
                </div>

                {/* STATUS */}
                <span className={`
                  chip capitalize font-medium px-3 py-1 rounded-full text-xs
                  ${a.appointment_status === 'pending' ? 'bg-amber-100 text-amber-700' : ''}
                  ${a.appointment_status === 'booked' ? 'bg-blue-100 text-blue-700' : ''}
                  ${a.appointment_status === 'completed' ? 'bg-emerald-100 text-emerald-700' : ''}
                  ${a.appointment_status === 'cancelled' ? 'bg-rose-100 text-rose-700' : ''}
                `}>
                  {a.appointment_status || 'pending'}
                </span>

                {/* ACTION BUTTONS */}
                <div className="flex gap-1 flex-wrap">
                  {/* VIEW DETAILS */}
                  <button
                    onClick={() => toggleDetails(a.id)}
                    className="btn-ghost text-xs py-1.5 px-3 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    {selectedId === a.id ? 'Hide' : 'View'}
                  </button>

                  {/* STATUS DROPDOWN */}
                  <select
                    value={a.appointment_status}
                    onChange={(e) => setStatus(a.id, e.target.value)}
                    disabled={
                      a.appointment_status === 'completed' ||
                      a.appointment_status === 'cancelled'
                    }
                    className={`
                      rounded-xl px-3 py-2 text-sm font-semibold
                      border outline-none transition-all cursor-pointer
                      ${a.appointment_status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100' : ''}
                      ${a.appointment_status === 'booked' ? 'bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100' : ''}
                      ${a.appointment_status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-300 cursor-not-allowed opacity-75' : ''}
                      ${a.appointment_status === 'cancelled' ? 'bg-rose-50 text-rose-700 border-rose-300 cursor-not-allowed opacity-75' : ''}
                    `}
                  >
                    {a.appointment_status === 'pending' && (
                      <>
                        <option value="pending">Pending</option>
                        <option value="booked">Approve Booking</option>
                        <option value="cancelled">Cancel Appointment</option>
                      </>
                    )}
                    {a.appointment_status === 'booked' && (
                      <>
                        <option value="booked">Booked</option>
                        <option value="completed">Complete</option>
                        <option value="cancelled">Cancel Appointment</option>
                      </>
                    )}
                    {a.appointment_status === 'completed' && (
                      <option value="completed">Completed</option>
                    )}
                    {a.appointment_status === 'cancelled' && (
                      <option value="cancelled">Cancelled</option>
                    )}
                  </select>
                </div>
              </div>

              {/* DETAILS SECTION */}
              {selectedId === a.id && (
                <div className="mt-5 border-t pt-4 grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Patient Name</p>
                    <p className="text-slate-600 dark:text-slate-400">{a.patient_name}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Age</p>
                    <p className="text-slate-600 dark:text-slate-400">{a.patient_age}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Mobile</p>
                    <p className="text-slate-600 dark:text-slate-400">{a.patient_mobile}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Address</p>
                    <p className="text-slate-600 dark:text-slate-400">{a.patient_address}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Reason To Visit</p>
                    <p className="text-slate-600 dark:text-slate-400">{a.reason_to_visit}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Payment Method</p>
                    <p className="text-slate-600 dark:text-slate-400 capitalize">{a.payment_method}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Payment Status</p>
                    <p className="text-slate-600 dark:text-slate-400 capitalize">{a.payment_status}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Appointment Status</p>
                    <p className="text-slate-600 dark:text-slate-400 capitalize">{a.appointment_status}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Notes</p>
                    <p className="text-slate-600 dark:text-slate-400">{a.notes || 'No notes'}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}