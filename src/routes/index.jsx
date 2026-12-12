import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthOutlet from "@auth-kit/react-router/AuthOutlet";
import Home from "../views/home/home";
import Login from "../views/login";
import Regiteruser from "../views/register/index.jsx";
import Calculator from "../views/calculator/index.jsx";
import Dashboard from "../views/dashboard/index.jsx";
import Layout from "../components/Layout/index.jsx";

const RoutesApp = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="calculate" element={<Calculator />} />
          {/* Páginas que exigem login */}
          <Route element={<AuthOutlet fallbackPath="/login" />}>
            <Route path="dashboard" element={<Dashboard />} />
          </Route>
        </Route>
        <Route path="/register" element={<Regiteruser />} />
        <Route path="/login" element={<Login />} />
        {/* Endereços antigos apontam para o painel */}
        <Route path="/private" element={<Navigate to="/dashboard" replace />} />
        <Route path="/listproduct" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default RoutesApp;
