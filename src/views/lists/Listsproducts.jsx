import "./listproducts.css";
import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { UserContext } from "../../context/user";
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader";
import blogFetch from "../../axios/config";

function ListProducts() {
  const { user, loading } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const authHeader = useAuthHeader();

  useEffect(() => {
    if (!user) return;
    const getProducts = async () => {
      setFetching(true);
      setError("");
      try {
        const response = await blogFetch({
          method: "get",
          url: `products/showproducts/${user.id}`,
          headers: { Authorization: authHeader },
        });
        setProducts(response.data.Products ?? []);
      } catch (err) {
        console.error("Erro ao buscar produtos:", err);
        setError("Não foi possível carregar seus produtos.");
      } finally {
        setFetching(false);
      }
    };
    getProducts();
  }, [user, authHeader]);

  // Sem login, manda para a tela de login em vez de ficar carregando para sempre
  if (!loading && !user) return <Navigate to="/login" replace />;

  if (loading || fetching) return <h1 className="list-status">Carregando ...</h1>;
  if (error) return <h1 className="list-status">{error}</h1>;
  if (products.length === 0) {
    return <h1 className="list-status">Você ainda não cadastrou nenhum produto.</h1>;
  }

  return (
    <div className="card-product">
      {products.map((object) => (
        <div className="post" key={object.id}>
          <div className="entyty">
            <h2>{object.product_name}</h2>
            <h2>{object.category}</h2>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ListProducts;
