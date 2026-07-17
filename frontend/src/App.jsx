import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import Home from './pages/Home.jsx';
import Doctors from './pages/Doctors.jsx';
import DoctorDetail from './pages/DoctorDetail.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import FAQ from './pages/FAQ.jsx';
import NotFound from './pages/NotFound.jsx';
import ForgetPassword from './pages/ForgetPassword.jsx';
import UserDashboard from './pages/user/Dashboard.jsx';
import UserAppointments from './pages/user/Appointments.jsx';
import UserProfile from './pages/user/Profile.jsx';

import DoctorDashboard from './pages/doctor/Dashboard.jsx';
import DoctorAppointments from './pages/doctor/Appointments.jsx';
import DoctorProfile from './pages/doctor/Profile.jsx';
import DoctorSlots from './pages/doctor/Slots.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminDoctors from './pages/admin/Doctors.jsx';
import AdminAppointments from './pages/admin/Appointments.jsx';
import AdminCategories from './pages/admin/Categories.jsx';
import AdminReviews from './pages/admin/Reviews.jsx';
import AdminSettings from './pages/admin/Settings.jsx';
 import ResetPassword from './pages/ResetPassword';

import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route
  path="/reset-password/:token"
  element={<ResetPassword />}
/>
        <Route path="/admin/login" element={<AdminLogin />} />
          {/* <Route path="/admin/signup" element={<AdminSignUp />} /> */}
      </Route>

      <Route element={<ProtectedRoute roles={['user']} />}>
       <Route element={<MainLayout />}>
        <Route element={<DashboardLayout role="user" />}>
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/dashboard/appointments" element={<UserAppointments />} />
          <Route path="/dashboard/profile" element={<UserProfile />} />
        </Route>
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['doctor']} />}>
       <Route element={<MainLayout />}>
        <Route element={<DashboardLayout role="doctor" />}>
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/profile" element={<DoctorProfile />} />
          <Route path="/doctor/slots" element={<DoctorSlots />} />
        </Route>
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['admin']} />}>
         <Route element={<MainLayout />}>
        <Route element={<DashboardLayout role="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
