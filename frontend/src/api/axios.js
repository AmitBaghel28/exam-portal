import axios from 'axios';

const API = axios.create({
  baseURL: 'https://exam-portal-n0i6.onrender.com/api',
});

// Har request mein token automatically lagao
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('userInfo'));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default API;