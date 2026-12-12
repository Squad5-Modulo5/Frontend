import { useContext } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useSignOut from "react-auth-kit/hooks/useSignOut";
import Footer from "../footer/footer";
import Header from "../header/header";
import { UserContext } from "../../context/user";

export default function Layout() {
  const { user } = useContext(UserContext);
  const signOut = useSignOut();
  const navigate = useNavigate();

  const links = [
    { to: "/", label: "Home" },
    { to: "/calculate", label: "Calculadora" },
    ...(user ? [{ to: "/dashboard", label: "Painel" }] : []),
  ];

  const action = user
    ? {
        label: "Sair",
        onClick: () => {
          signOut();
          navigate("/");
        },
      }
    : { label: "Login", to: "/login" };

  return (
    <>
      <Header links={links} action={action} />
      <Outlet />
      <Footer />
    </>
  );
}
