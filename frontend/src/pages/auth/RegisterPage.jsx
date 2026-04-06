export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <form className="grid w-full max-w-2xl gap-4 rounded-2xl bg-white p-8 shadow-lg md:grid-cols-2">
        <input className="rounded-lg border p-3" type="text" placeholder="Username" required />
        <input className="rounded-lg border p-3" type="email" placeholder="Email" required />
        <input className="rounded-lg border p-3" type="password" placeholder="Password" required />
        <input className="rounded-lg border p-3" type="number" min="0" placeholder="Age" />
        <select className="rounded-lg border p-3">
          <option>Patient</option>
          <option>Doctor</option>
          <option>Lab Tech</option>
          <option>Receptionist</option>
        </select>
        <input className="rounded-lg border p-3" type="text" placeholder="Gender" />
        <button className="rounded-lg bg-brand-700 p-3 font-semibold text-white md:col-span-2" type="submit">
          Create Account
        </button>
      </form>
    </div>
  );
}
