import { Router } from 'express';

const router = Router();

// Simple version: any valid pincode is accepted.
// Later you can call the Shiprocket serviceability API here.
router.get('/:pin', (req, res) => {
  const pin = req.params.pin;
  if (!/^\d{6}$/.test(pin)) return res.status(400).json({ message: 'Enter a valid 6 digit pincode' });
  res.json({ pincode: pin, serviceable: true, message: 'Delivery available. Usually 4 to 7 working days.' });
});

export default router;
