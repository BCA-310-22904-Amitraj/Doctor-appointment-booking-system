import api from './api.js';
export const authApi = {
  signup: (data) => api.post('/auth/signup', data).then((r) => r.data),
  login:  (data) => api.post('/auth/login',  data).then((r) => r.data),
  me:     ()     => api.get('/auth/me').then((r) => r.data),
  
  forgotPassword: (email) =>
    api.post('/auth/forgot-password', {
      email
    }),

  resetPassword: (data) =>
    api.post('/auth/reset-password', data)


};
export const doctorApi = {
  list:   (params) => api.get('/doctors', { params }).then((r) => r.data),
  get:    (id)     => api.get(`/doctors/${id}`).then((r) => r.data),
  create: (data)   => api.post('/doctors', data).then((r) => r.data),
  update: (id, d)  => api.put(`/doctors/${id}`, d).then((r) => r.data),
  remove: (id)     => api.delete(`/doctors/${id}`).then((r) => r.data),
};
export const apptApi = {
  book:   (data) => api.post('/appointments', data).then((r) => r.data),
  list:   ()     => api.get('/appointments').then((r) => r.data),
  update: (id, d)=> api.put(`/appointments/${id}`, d).then((r) => r.data),
cancel: (id) =>
  api.put(`/appointments/cancel/${id}`)
    .then((r) => r.data),
  reschedule: async (id, data) => {

  const res = await api.put(
    `/appointments/${id}/reschedule`,
    data
  );

  return res.data;

},
};

export const reviewApi = {
  create: (data)   => api.post('/reviews', data).then((r) => r.data),
  list:   (docId)  => api.get(`/reviews/${docId}`).then((r) => r.data),
};
export const adminApi = {
  stats:    () => api.get('/admin/stats').then((r) => r.data),
  users:    () => api.get('/admin/users').then((r) => r.data),
  doctors:  () => api.get('/admin/doctors').then((r) => r.data),
  blockUser:    (id) => api.put(`/admin/users/${id}/block`).then((r) => r.data),
  deleteUser:   (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  blockDoctor:  (id) => api.put(`/admin/doctors/${id}/block`).then((r) => r.data),
  approveDoctor:(id) => api.put(`/admin/doctors/${id}/approve`).then((r) => r.data),
    // Reviews
  reviews: () =>
    api.get('/admin/reviews')
      .then((r) => r.data),

  approveReview: (id) =>
    api.put(`/admin/reviews/${id}/approve`)
      .then((r) => r.data),
};
export const specApi = {
  list:   ()      => api.get('/specializations').then((r) => r.data),
  create: (data)  => api.post('/specializations', data).then((r) => r.data),
  update: (id, d) => api.put(`/specializations/${id}`, d).then((r) => r.data),
  remove: (id)    => api.delete(`/specializations/${id}`).then((r) => r.data),
};

export const paymentApi = {

  createOrder: async (data) => {
    const res =
      await api.post(
        '/payments/create-order',
        data
      );

    return res.data;
  },

  verifyPayment: async (data) => {
    const res =
      await api.post(
        '/payments/verify-payment',
        data
      );

    return res.data;
  }
};

