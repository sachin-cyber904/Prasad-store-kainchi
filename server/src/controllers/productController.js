import Product from '../models/Product.js';

export async function listProducts(req, res) {
  const filter = { active: true };
  if (req.query.category) filter.category = String(req.query.category);
  const products = await Product.find(filter).sort({ createdAt: 1 });
  res.json(products);
}

export async function getProduct(req, res) {
  const product = await Product.findOne({ slug: req.params.slug, active: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}
