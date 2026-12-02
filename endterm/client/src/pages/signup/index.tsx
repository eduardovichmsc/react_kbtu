import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { validateEmail, validatePassword } from "@/services/auth.service";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/states";
import { AuthCard } from "@/components/auth/card";
import { LINKS } from "@/utils/paths";
import { cn } from "@/utils/cn";

export default function SignupPage() {
  const { signup } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const nameError = form.name.trim().length < 2 ? "Минимум 2 символа" : null;
  const emailError = validateEmail(form.email);
  const passwordError = validatePassword(form.password);

  let confirmError: string | null = null;
  if (!form.confirm) confirmError = "Повторите пароль";
  else if (form.confirm !== form.password) confirmError = "Пароли не совпадают";

  const rules = [
    { label: "8+ символов", done: form.password.length >= 8 },
    { label: "цифра", done: /\d/.test(form.password) },
    { label: "спецсимвол", done: /[^A-Za-z0-9]/.test(form.password) },
  ];

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (nameError || emailError || passwordError || confirmError) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (err) {
      setServerError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Регистрация"
      subtitle="Сохраняйте комплекты и историю аренды"
      footer={
        <>
          Уже есть аккаунт?{" "}
          <Link to={LINKS.login} state={location.state} className="text-accent">
            Войти
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && <Alert kind="error">{serverError}</Alert>}
        <Input
          label="Имя"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={submitted ? nameError : null}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={submitted ? emailError : null}
        />
        <div className="space-y-2">
          <Input
            label="Пароль"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={submitted ? passwordError : null}
          />
          <ul className="flex gap-2 flex-wrap" aria-label="Требования к паролю">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={cn(
                  "text-xs rounded-full px-2.5 py-1 border",
                  rule.done
                    ? "border-emerald-500/40 text-emerald-300"
                    : "border-neutral-800 text-neutral-500",
                )}
              >
                {rule.done ? "✓" : "•"} {rule.label}
              </li>
            ))}
          </ul>
        </div>
        <Input
          label="Повторите пароль"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={handleChange}
          error={submitted ? confirmError : null}
        />
        <Button type="submit" className="w-full" loading={submitting}>
          Создать аккаунт
        </Button>
      </form>
    </AuthCard>
  );
}
