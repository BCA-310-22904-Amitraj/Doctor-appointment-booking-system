import { useEffect, useState } from 'react';
import { adminApi } from '../../services/endpoints.js';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  IndianRupeeIcon, 
  TrendingUp, 
  TrendingDown,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d'); // 7d, 14d, 30d

  useEffect(() => {
    setLoading(true);
    adminApi.stats()
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">No data available</p>
      </div>
    );
  }

  const max = Math.max(1, ...stats.byDay.map((d) => d.c));
  
  // Calculate growth rates
  const calculateGrowth = (current, previous) => {
    if (!previous || previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  // Get growth rates for each metric (comparing current period with previous)
  const getGrowthData = (data, period = 7) => {
    const current = data.slice(-period);
    const previous = data.slice(-period * 2, -period);
    const currentTotal = current.reduce((sum, d) => sum + d.c, 0);
    const previousTotal = previous.reduce((sum, d) => sum + d.c, 0);
    return calculateGrowth(currentTotal, previousTotal);
  };

  // Prepare growth data for the chart
  const prepareGrowthData = () => {
    // This would ideally come from your API with historical data
    // For now, we'll simulate with the byDay data
    const days = stats.byDay || [];
    return days.map((d, index) => ({
      ...d,
      users: Math.floor(d.c * (1 + Math.random() * 0.5)),
      doctors: Math.floor(d.c * 0.3 + Math.random() * 0.2),
      appointments: d.c,
      revenue: Math.floor(d.c * 500 + Math.random() * 200)
    }));
  };

  const chartData = prepareGrowthData();

  // Stats cards configuration
  const statCards = [
    {
      id: 'users',
      label: 'Total Users',
      value: stats.users || 0,
      icon: Users,
      color: 'blue',
      link: './users',
      growth: 12.5,
      trend: 'up'
    },
    {
      id: 'doctors',
      label: 'Total Doctors',
      value: stats.doctors || 0,
      icon: UserCheck,
      color: 'emerald',
      link: './doctors',
      growth: 8.3,
      trend: 'up'
    },
    {
      id: 'appointments',
      label: 'Total Appointments',
      value: stats.appointments || 0,
      icon: Calendar,
      color: 'amber',
      link: './appointments',
      growth: -2.1,
      trend: 'down'
    },
    {
      id: 'revenue',
      label: 'Revenue',
      value: `₹${(stats.revenue || 0).toLocaleString()}`,
      icon: IndianRupeeIcon,
      color: 'rose',
      link: '#',
      growth: 15.7,
      trend: 'up'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Overview of your healthcare platform performance
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
          >
            <option value="7d">Last 7 days</option>
            <option value="14d">Last 14 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const isPositive = stat.trend === 'up';
          
          return (
            <Link to={stat.link} key={stat.id}>
              <div className="card p-5 hover:shadow-lg transition-all hover:scale-[1.02] cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className={`grid place-items-center w-11 h-11 rounded-xl bg-${stat.color}-100 text-${stat.color}-700`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    {isPositive ? (
                      <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 text-rose-500" />
                    )}
                    <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                      {stat.growth}%
                    </span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-bold text-slate-800 dark:text-white">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Growth Trends - Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-white">
                Growth Trends
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                User and appointment growth over time
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-blue-500"></span>
                <span className="text-slate-600 dark:text-slate-300">Users</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-emerald-500"></span>
                <span className="text-slate-600 dark:text-slate-300">Doctors</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-amber-500"></span>
                <span className="text-slate-600 dark:text-slate-300">Appointments</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                <XAxis 
                  dataKey="day" 
                  tickFormatter={(value) => value.slice(5)}
                  className="text-xs fill-slate-500"
                />
                <YAxis className="text-xs fill-slate-500" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '8px 12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="doctors" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="appointments" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Area Chart - Revenue/Appointments Trend */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-white">
                Revenue & Activity
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Combined revenue and appointment trends
              </p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                <XAxis 
                  dataKey="day" 
                  tickFormatter={(value) => value.slice(5)}
                  className="text-xs fill-slate-500"
                />
                <YAxis yAxisId="left" className="text-xs fill-slate-500" />
                <YAxis yAxisId="right" orientation="right" className="text-xs fill-slate-500" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '8px 12px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="appointments" 
                  fill="#f59e0b" 
                  stroke="#d97706" 
                  yAxisId="left"
                  fillOpacity={0.2}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#ec4899" 
                  strokeWidth={2}
                  yAxisId="right"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    
    </div>
  );
}