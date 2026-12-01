const express = require('express');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const routes = express.Router();

// AdminSideModule
const createAdmin = require('../AdminSideModule/createAdmin');
const adminLogin = require('../AdminSideModule/loginAdmin');
const getAdminMe = require('../AdminSideModule/getAdminMe');

const getFolders = require('../AdminSideModule/getFolders');
const addFolder = require('../AdminSideModule/addFolder');
const updateFolder = require('../AdminSideModule/updateFolder');
const deleteFolder = require('../AdminSideModule/deleteFolder');

const addPortfolio = require('../AdminSideModule/addPortfolio');
const deletePortfolio = require('../AdminSideModule/deletePortfolio');

const getBookings = require('../AdminSideModule/getBookings');
const deleteBooking = require('../AdminSideModule/deleteBooking');
const updateBookingStatus = require('../AdminSideModule/updateBookingStatus');

// Admin Client Portal Modules
const createClient = require('../AdminSideModule/createClient');
const getClients = require('../AdminSideModule/getClients');
const updateClient = require('../AdminSideModule/updateClient');
const deleteClient = require('../AdminSideModule/deleteClient');

// Admin Project Modules
const createProject = require('../AdminSideModule/createProject');
const getProjects = require('../AdminSideModule/getProjects');
const getProjectById = require('../AdminSideModule/getProjectById');
const updateProject = require('../AdminSideModule/updateProject');
const deleteProject = require('../AdminSideModule/deleteProject');
const addDeliverable = require('../AdminSideModule/addDeliverable');

// Admin Invoice Modules
const createInvoice = require('../AdminSideModule/createInvoice');
const getInvoices = require('../AdminSideModule/getInvoices');
const getInvoiceById = require('../AdminSideModule/getInvoiceById');
const updateInvoice = require('../AdminSideModule/updateInvoice');
const deleteInvoice = require('../AdminSideModule/deleteInvoice');

// ClientSideModule (public)
const getPortfolio = require('../ClientSideModule/getPortfolio');
const createBooking = require('../ClientSideModule/createBooking');
const sendOtp = require('../ClientSideModule/sendOtp');
const verifyOtp = require('../ClientSideModule/verifyOtp');

// Client Portal Modules
const clientLogin = require('../ClientSideModule/clientLogin');
const getClientMe = require('../ClientSideModule/getClientMe');
const getClientProjects = require('../ClientSideModule/getClientProjects');
const getClientProjectById = require('../ClientSideModule/getClientProjectById');

// Middleware
const auth = require('../middleware/auth');
const clientAuth = require('../middleware/clientAuth');
const upload = require('../middleware/upload');

// Deliverable upload with size limit (50 MB)
const uploadAny = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

// Rate limiters
const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many OTP requests. Please try again later.' },
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many verification attempts. Please try again later.' },
});

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many booking requests. Please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
});

/* ===== AUTH ===== */

routes.post('/admin/create', authLimiter, createAdmin);
routes.post('/admin/login', authLimiter, adminLogin);
routes.get('/admin/me', auth, getAdminMe);

/* ===== FOLDERS & BOOKINGS & OTP ===== */

routes.get('/folders', getFolders); // public
routes.post('/booking', bookingLimiter, createBooking);
routes.post('/send-otp', otpSendLimiter, sendOtp);
routes.post('/verify-otp', otpVerifyLimiter, verifyOtp);

routes.post('/admin/folder', auth, upload.single('image'), addFolder);
routes.put('/admin/folder/:id', auth, upload.single('image'), updateFolder);
routes.delete('/admin/folder/:id', auth, deleteFolder);

/* ===== PORTFOLIO ===== */

routes.get('/portfolio', getPortfolio);
routes.post('/admin/portfolio', auth, upload.single('image'), addPortfolio);
routes.delete('/admin/portfolio/:id', auth, deletePortfolio);

routes.get('/admin/bookings', auth, getBookings);
routes.delete('/admin/booking/:id', auth, deleteBooking);
routes.put('/admin/booking/:id/status', auth, updateBookingStatus);

/* ===== ADMIN — CLIENT MANAGEMENT ===== */

routes.post('/admin/clients', auth, createClient);
routes.get('/admin/clients', auth, getClients);
routes.put('/admin/clients/:id', auth, updateClient);
routes.delete('/admin/clients/:id', auth, deleteClient);

/* ===== ADMIN — PROJECT MANAGEMENT ===== */

routes.post('/admin/projects', auth, createProject);
routes.get('/admin/projects', auth, getProjects);
routes.get('/admin/projects/:id', auth, getProjectById);
routes.put('/admin/projects/:id', auth, updateProject);
routes.delete('/admin/projects/:id', auth, deleteProject);
routes.post('/admin/projects/:id/deliverable', auth, uploadAny.single('file'), addDeliverable);

/* ===== ADMIN — INVOICES ===== */

routes.post('/admin/invoices', auth, createInvoice);
routes.get('/admin/invoices', auth, getInvoices);
routes.get('/admin/invoices/:id', auth, getInvoiceById);
routes.put('/admin/invoices/:id', auth, updateInvoice);
routes.delete('/admin/invoices/:id', auth, deleteInvoice);

/* ===== CLIENT PORTAL ===== */

routes.post('/client/login', authLimiter, clientLogin);
routes.get('/client/me', clientAuth, getClientMe);
routes.get('/client/projects', clientAuth, getClientProjects);
routes.get('/client/projects/:id', clientAuth, getClientProjectById);

module.exports = routes;
