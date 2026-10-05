import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-3 text-ink/70">The page you opened does not exist.</p>
      <Link to="/" className="btn-primary mt-6">Go to home</Link>
    </div>
  );
}
