import axios from 'axios';
import { useNavigate } from 'react-router-dom';
const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });
let domain = window.location.origin
const formDataURL = ['product/add-product-images', '/user/update-profile', '/admin/update-subscripiton-plans', '/operation-head/coach/add-coach', '/admin/course/add-course-step-one', '/admin/course/add-course-step-two'];
api.interceptors.request.use((req) => {
  let token = null;
  const stored =
    sessionStorage.getItem('student_management') ||
    sessionStorage.getItem('boroma_admin_token') ||
    localStorage.getItem('student_management') ||
    localStorage.getItem('boroma_admin_token') ||
    sessionStorage.getItem('token') ||
    localStorage.getItem('token');

  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      token =
        parsed?.token ||
        parsed?.access_token ||
        parsed?.jwt ||
        parsed?.jwtToken ||
        (typeof parsed === 'string' ? parsed : null);
    } catch {
      token = stored;
    }
  }

  req.headers['Content-Type'] = 'application/json';
  if (formDataURL.includes(req.url)) {
    req.headers['Content-Type'] = 'multipart/form-data';
  }
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
    req.headers['token'] = token;
  }
  if (domain) {
    req.headers['Domain'] = domain;
  }
  return req;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && [401, 403].includes(error.response.status)) {
      sessionStorage.removeItem('student_management');
    }
    return Promise.reject(error);
  }
);

export default api;
