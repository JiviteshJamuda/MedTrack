export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-slate-200 p-6">
      <form className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">Login to MedTrack</h1>
        <div className="space-y-4">
          <input className="w-full rounded-lg border p-3" type="email" placeholder="Email" required />
          <input className="w-full rounded-lg border p-3" type="password" placeholder="Password" required />
          <button className="w-full rounded-lg bg-brand-700 p-3 font-semibold text-white" type="submit">
            Sign In
          </button>
        </div>
      </form>
    </div>
  );
}
