import { Router } from 'express';
import { createOrder, trackOrder } from '../controllers/orderController.js';

const router = Router();
router.post('/', createOrder);
router.get('/track', trackOrder);
export default router;
