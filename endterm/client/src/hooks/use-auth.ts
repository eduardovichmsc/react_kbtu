import { authService, type ProfileInput, type SignupInput } from "@/services/auth.service";
import { useStore } from "@/store/use-store";

export function useAuth() {
  const { user, setSession, setUser, logout } = useStore();

  async function login(email: string, password: string) {
    const response = await authService.login(email, password);
    setSession(response.token, response.user);
  }

  async function signup(input: SignupInput) {
    const response = await authService.signup(input);
    setSession(response.token, response.user);
  }

  async function updateProfile(input: ProfileInput) {
    setUser(await authService.updateProfile(input));
  }

  return { user, login, signup, logout, updateProfile };
}
