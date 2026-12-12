/* eslint-disable react/prop-types */
import { useState, createContext, useEffect, useCallback } from "react";
import blogFetch from "../axios/config";
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader";
import { useReactAuthKit } from "react-auth-kit/AuthContext";

// @ts-ignore
export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // loading = true enquanto ainda não sabemos se há usuário logado
  const [loading, setLoading] = useState(true);

  // O AuthProvider do react-auth-kit não re-renderiza os filhos ao entrar/sair,
  // então nos inscrevemos nas mudanças do token para atualizar o usuário.
  const tokenObject = useReactAuthKit();
  const [, setAuthVersion] = useState(0);
  useEffect(() => {
    tokenObject.subscribe(() => setAuthVersion((v) => v + 1));
  }, [tokenObject]);
  const authHeader = useAuthHeader();

  const getUser2 = useCallback(async () => {
    if (!authHeader) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const responseUser = await blogFetch({
        method: "get",
        url: "/user/profile",
        responseType: "json",
        headers: { Authorization: authHeader },
      });
      setUser(responseUser.data.profile);
    } catch (error) {
      console.log(error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [authHeader]);

  // Busca o usuário de novo sempre que o login muda (entrar/sair)
  useEffect(() => {
    getUser2();
  }, [getUser2]);

  return (
    <UserContext.Provider value={{ user, loading, getUser2 }}>
      {children}
    </UserContext.Provider>
  );
};
