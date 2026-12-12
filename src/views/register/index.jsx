import { AxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import blogFetch from "../../axios/config";
import AuthLayout from "../../components/auth/AuthLayout";
import PillInput from "../../components/auth/PillInput";
import registerIllustration from "../../assets/figma/register-electivire.png";

function Regiteruser() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState } = useForm();
  const [errors, setErrors] = useState([]);

  const onSubmit = async (values) => {
    setErrors([]);
    try {
      const response = await blogFetch.post("user/register", values);
      navigate("/login", { state: { message: `${response.data.message} Agora faça o login.` } });
    } catch (err) {
      if (err instanceof AxiosError) {
        const data = err.response?.data;
        if (data?.errors?.length) {
          setErrors(data.errors.map((e) => e.msg));
        } else {
          setErrors([data?.message || "Não foi possível conectar ao servidor."]);
        }
      } else if (err instanceof Error) {
        setErrors([err.message]);
      }
    }
  };

  return (
    <AuthLayout title="Criar usuário" image={registerIllustration} imageVariant="register">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <PillInput {...register("name")} id="name" label="Nome" type="text" autoComplete="name" placeholder="Exemplo" required />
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
          autoComplete="new-password"
          placeholder="Exemplo"
          required
        />

        {errors.length > 0 && (
          <div className="auth-feedback auth-feedback--error" role="alert">
            {errors.map((msg) => (
              <div key={msg}>{msg}</div>
            ))}
          </div>
        )}

        <button className="figma-button" type="submit" disabled={formState.isSubmitting}>
          Criar
        </button>

        <p className="auth-switch">
          Já tem conta? <Link to="/login">Fazer login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Regiteruser;
