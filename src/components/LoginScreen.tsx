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
    <div className="flex min-h-screen items-center justify-center bg-[#F6F5FB] p-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#EBE7F8] bg-white p-7 shadow-[0_16px_40px_-16px_rgba(76,29,149,0.16)]">
        <Logo />

        <h1 className="mt-6 text-xl font-bold tracking-[-0.02em] text-[#1E1B2E]">
          ปลดล็อกคลังส่วนตัว
        </h1>
        <p className="mt-1 text-sm text-[#6E6787]">
          กรอกรหัสผ่านเพื่อซิงก์บอร์ดและรายการของคุณ
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="keep-password" className="block text-xs font-semibold text-[#524B6B]">
              รหัสผ่าน
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8B83A6]" />
              <input
                id="keep-password"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E5E0F5] bg-[#FAF9FE] py-2.5 pr-3.5 pl-10 text-sm text-[#1E1B2E] transition focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#EDE9FE] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#7C3AED] py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(124,58,237,0.45)] transition hover:bg-[#6D28D9] disabled:opacity-60"
          >
            {submitting ? 'กำลังตรวจสอบ...' : 'เข้าสู่ Keep'}
          </button>
        </form>
      </div>
    </div>
  );
}
