const express = require('express');
const router = express.Router();
const { getDashboardStats, getUsers, getAllBills, generateBill, generateBulkBills, deleteUser } = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.use(authenticate, requireAdmin);

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/bills', getAllBills);
router.post('/bills/generate', generateBill);
router.post('/bills/generate-bulk', generateBulkBills);

module.exports = router;
