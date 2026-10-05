import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import auth from '../middleware/auth.js';
import {
  login, listOrders, getOrder, updateOrder,
  listAllProducts, createProduct, updateProduct, stats, uploadSignature, getSmtp, saveSmtp, testSmtp,
} from '../controllers/adminController.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many attempts. Try again later.' },
});

router.post('/login', loginLimiter, login);

router.use(auth);
router.get('/stats', stats);
router.get('/orders', listOrders);
router.get('/orders/:id', getOrder);
router.patch('/orders/:id', updateOrder);
router.get('/products', listAllProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.post('/upload-signature', uploadSignature);
router.get('/smtp', getSmtp);
router.put('/smtp', saveSmtp);
router.post('/smtp/test', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many test emails. Try again later.' } }), testSmtp);

export default router;
