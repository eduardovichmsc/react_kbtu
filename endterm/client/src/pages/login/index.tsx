import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { validateEmail } from "@/services/auth.service";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/states";
import { AuthCard } from "@/components/auth/card";
import { LINKS } from "@/utils/paths";

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailError = validateEmail(email);
  const passwordError = password ? null : "Введите пароль";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (emailError || passwordError) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setServerError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Вход"
      subtitle={location.state?.from ? "Войдите, чтобы продолжить" : "С возвращением в FrameRent"}
      footer={
        <>
          Нет аккаунта?{" "}
          <Link to={LINKS.signup} state={location.state} className="text-accent">
            Зарегистрируйтесь
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && <Alert kind="error">{serverError}</Alert>}
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={submitted ? emailError : null}
        />
        <Input
          label="Пароль"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={submitted ? passwordError : null}
        />
        <Button type="submit" className="w-full" loading={submitting}>
          Войти
        </Button>
      </form>
    </AuthCard>
  );
}
