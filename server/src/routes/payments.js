import { Router } from 'express';
import { verifyPayment, webhook } from '../controllers/paymentController.js';

const router = Router();
router.post('/verify', verifyPayment);
router.post('/webhook', webhook);
export default router;
