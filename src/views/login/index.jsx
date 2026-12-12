import "./longin.css";
import { AxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useSignIn from "react-auth-kit/hooks/useSignIn";
import blogFetch from "../../axios/config";
import AuthLayout from "../../components/auth/AuthLayout";
import PillInput from "../../components/auth/PillInput";
import loginIllustration from "../../assets/pokemons/eletric_pokemon (3).png";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState } = useForm();
  const [error, setError] = useState("");
  const signIn = useSignIn();
  // Mensagem enviada pela tela de cadastro depois de criar a conta
  const successMessage = location.state?.message;

  const onSubmit = async (values) => {
    setError("");
    try {
      const response = await blogFetch.post("/user/login", values);
      const ok = signIn({
        auth: { token: response.data.token, type: "Bearer" },
        userState: { name: response.data.name, uid: response.data.id },
      });
      if (ok) {
        navigate("/dashboard");
      } else {
        setError("Não foi possível entrar. Tente novamente.");
      }
    } catch (err) {
      if (err instanceof AxiosError) {
        const data = err.response?.data;
        setError(data?.errors?.[0]?.msg || data?.message || "Não foi possível conectar ao servidor.");
      } else if (err instanceof Error) {
        setError(err.message);
      }
    }
  };

  return (
    <AuthLayout title="Fazer login" image={loginIllustration} imageVariant="login">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {successMessage && !error && <p className="auth-feedback auth-feedback--success">{successMessage}</p>}

        <PillInput
          {...register("email")}
          id="email-address"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Exemplo"
          required
        />
        <PillInput
          {...register("password")}
          id="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="Exemplo"
          required
        />

        {error && (
          <p className="auth-feedback auth-feedback--error" role="alert">
            {error}
          </p>
        )}

        <button className="figma-button" type="submit" disabled={formState.isSubmitting}>
          Login
        </button>

        <p className="auth-switch">
          Ainda não tem conta? <Link to="/register">Criar usuário</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Login;
