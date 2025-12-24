import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050';

if (!apiBaseUrl) {
  console.error('VITE_API_BASE_URL is not set. Please check your .env file.');
}

const api = axios.create({
  baseURL: apiBaseUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // eslint-disable-next-line no-param-reassign
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function loginRequest(phoneNumber, password) {
  const res = await api.post('/auth/login', { phoneNumber, password });
  return res.data;
}

export async function registerRequest(name, phoneNumber, password) {
  const res = await api.post('/auth/register', {
    name,
    phoneNumber,
    password,
  });
  return res.data;
}

export async function getMe() {
  const res = await api.get('/users/me');
  return res.data;
}

export async function getContacts() {
  const res = await api.get('/users/contacts');
  return res.data;
}

export async function createOrGetChat(receiverId) {
  const res = await api.post('/chats', { receiverId });
  return res.data;
}

export async function getChatById(chatId) {
  const res = await api.get(`/chats/${chatId}`);
  return res.data;
}

export async function getMessages(chatId) {
  const res = await api.get(`/messages/${chatId}`);
  return res.data;
}

export async function postMessageFallback({ chatId, receiverId, content }) {
  const res = await api.post('/messages', { chatId, receiverId, content });
  return res.data;
}


