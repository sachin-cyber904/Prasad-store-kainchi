export function Loading({ text = 'Loading...' }) {
  return <p className="container-page py-16 text-center text-sm text-ink/60">{text}</p>;
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
      {message}
    </p>
  );
}
