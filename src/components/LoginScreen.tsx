import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { Logo } from './shell/Logo';

interface LoginScreenProps {
  onLogin: (password: string) => Promise<void>;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password.trim()) {
      setError('กรุณากรอกรหัสผ่าน');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onLogin(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8F3] p-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#E4E8DC] bg-white p-7 shadow-[0_16px_40px_-16px_rgba(45,69,39,0.16)]">
        <Logo />

        <h1 className="mt-6 text-xl font-bold tracking-[-0.02em] text-[#1D261C]">
          ปลดล็อกคลังส่วนตัว
        </h1>
        <p className="mt-1 text-sm text-[#5D6B5A]">
          กรอกรหัสผ่านเพื่อซิงก์บอร์ดและรายการของคุณ
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="keep-password" className="block text-xs font-semibold text-[#4F5D4D]">
              รหัสผ่าน
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B8877]" />
              <input
                id="keep-password"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#DDE4D4] bg-[#FAFBF7] py-2.5 pr-3.5 pl-10 text-sm text-[#1D261C] transition focus:border-[#4A6B41] focus:bg-white focus:ring-2 focus:ring-[#EAF1E4] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#FCEBF0] px-3 py-2 text-xs font-medium text-[#A33353]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#4A6B41] py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(74,107,65,0.45)] transition hover:bg-[#3B5733] disabled:opacity-60"
          >
            {submitting ? 'กำลังตรวจสอบ...' : 'เข้าสู่ Keep'}
          </button>
        </form>
      </div>
    </div>
  );
}
