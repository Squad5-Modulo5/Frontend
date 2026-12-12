/* eslint-disable react/prop-types */
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AxiosError } from "axios";
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader";
import blogFetch from "../../axios/config";
import { UserContext } from "../../context/user";
import ItemModal from "../../components/calculator/ItemModal";
import PillInput from "../../components/auth/PillInput";
import { CATEGORIES, TIPS, brl, getTariff, kwh, pct, setTariff } from "../../utils/energy";
import dashboardIllustration from "../../assets/pokemons/eletric_pokemon_(5).png";

// Painel do usuário logado (não existe no Figma; segue o mesmo estilo das outras telas).
// Mostra os aparelhos salvos na conta, com consumo mensal, custo e ranking.

// Barra horizontal ranqueada: nome, barra e valor na mesma linha (lista de medidores)
function MeterRow({ label, sublabel, value, max, share, cost, onDelete }) {
  const width = max > 0 ? Math.max((value / max) * 100, 2) : 0;
  const tip = `${label}: ${kwh.format(value)} kWh/mês · ${brl.format(cost)} · ${pct.format(share)} do total`;
  return (
    <li className="meter-row">
      <div className="meter-row__label">
        <span className="meter-row__name" title={label}>
          {label}
        </span>
        {sublabel && <span className="meter-row__sub">{sublabel}</span>}
      </div>
      <div className="meter-row__track" data-tip={tip} title={tip}>
        <div className="meter-row__bar" style={{ width: `${width}%` }} />
      </div>
      <div className="meter-row__value">
        <strong>{kwh.format(value)} kWh</strong>
        <span>{brl.format(cost)}</span>
      </div>
      {onDelete && (
        <button type="button" className="meter-row__delete" onClick={onDelete} aria-label={`Excluir ${label}`}>
          ×
        </button>
      )}
    </li>
  );
}

export default function Dashboard() {
  const { user } = useContext(UserContext);
  const authHeader = useAuthHeader();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState("");
  const [tariff, setTariffState] = useState(getTariff);

  const headers = useMemo(() => ({ Authorization: authHeader }), [authHeader]);

  const loadProducts = useCallback(async () => {
    if (!user) return;
    setError("");
    try {
      const { data } = await blogFetch.get(`products/showproducts/${user.id}`, { headers });
      setProducts(data.Products ?? []);
    } catch (err) {
      console.error(err);
      setError("Não foi possível carregar seus aparelhos.");
    } finally {
      setLoading(false);
    }
  }, [user, headers]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setModalError("");
  }, []);

  const changeTariff = (value) => {
    setTariffState(value);
    if (Number(value) > 0) setTariff(value);
  };

  // Cria o produto e, em seguida, o consumo dele. Se o consumo falhar, desfaz o produto.
  const addDevice = async (values) => {
    setModalError("");
    let productId = null;
    try {
      const { data } = await blogFetch.post(
        `products/creatproducts/${user.id}`,
        { product_name: values.name.trim(), category: values.category },
        { headers }
      );
      productId = data.newProduct.id;
      await blogFetch.post(`/consumpition/createconsumpition/${productId}`, {
        Measurement: "W",
        power: values.power,
        duration: values.duration,
        days: values.days,
      });
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      if (productId) {
        await blogFetch.delete(`products/deleteproduct/${productId}`, { headers }).catch(() => {});
      }
      const msg = err instanceof AxiosError ? err.response?.data?.message : null;
      setModalError(msg || "Não foi possível salvar o aparelho. Tente novamente.");
    }
  };

  const deleteDevice = async (device) => {
    if (!window.confirm(`Excluir "${device.name}" do seu painel?`)) return;
    try {
      await blogFetch.delete(`products/deleteproduct/${device.id}`, { headers });
      setProducts((list) => list.filter((p) => p.id !== device.id));
    } catch {
      setError("Não foi possível excluir o aparelho.");
    }
  };

  // Um aparelho = um produto; o consumo mensal é a soma dos consumos dele
  const price = Number(tariff) || 0;
  const devices = products
    .map((p) => ({
      id: p.id,
      name: p.product_name,
      category: p.category,
      kwh: (p.consumptions ?? []).reduce((sum, c) => sum + Number(c.resultConsumption), 0),
    }))
    .sort((a, b) => b.kwh - a.kwh);

  const totalKwh = devices.reduce((sum, d) => sum + d.kwh, 0);
  const byCategory = Object.entries(
    devices.reduce((acc, d) => ({ ...acc, [d.category]: (acc[d.category] ?? 0) + d.kwh }), {})
  )
    .map(([name, value]) => ({ name, kwh: value }))
    .sort((a, b) => b.kwh - a.kwh);
  const top = devices[0];
  const topCategory = byCategory[0]?.name;
  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <main className="dashboard-page">
      <img className="dashboard-illustration" src={dashboardIllustration} alt="" aria-hidden="true" />

      <div className="dashboard-content">
        <header className="dashboard-hero">
          <h1>Olá, {firstName}!</h1>
          <p>Acompanhe o consumo dos seus aparelhos e descubra onde dá para economizar.</p>
        </header>

        {/* Indicadores principais */}
        <section className="kpi-row" aria-label="Resumo do mês">
          <article className="kpi">
            <span className="kpi__label">Consumo/mês</span>
            <strong className="kpi__value">{kwh.format(totalKwh)}</strong>
            <span className="kpi__unit">kWh</span>
          </article>
          <article className="kpi">
            <span className="kpi__label">Custo/mês</span>
            <strong className="kpi__value">{brl.format(totalKwh * price)}</strong>
            <span className="kpi__unit">a {brl.format(price)} por kWh</span>
          </article>
          <article className="kpi">
            <span className="kpi__label">Aparelhos</span>
            <strong className="kpi__value">{devices.length}</strong>
            <span className="kpi__unit">cadastrados</span>
          </article>
          <article className="kpi">
            <span className="kpi__label">Maior gasto</span>
            <strong className="kpi__value kpi__value--text" title={top?.name}>
              {top ? top.name : "—"}
            </strong>
            <span className="kpi__unit">{top && totalKwh > 0 ? `${pct.format(top.kwh / totalKwh)} do consumo` : "adicione aparelhos"}</span>
          </article>
        </section>

        <div className="dashboard-grid">
          {/* Aparelhos */}
          <section className="dash-card dash-card--wide" aria-labelledby="devices-title">
            <header className="dash-card__header">
              <h2 id="devices-title">Seus aparelhos</h2>
            </header>
            <div className="dash-card__body">
              {loading ? (
                <p className="dash-empty">Carregando...</p>
              ) : error ? (
                <p className="auth-feedback auth-feedback--error">{error}</p>
              ) : devices.length === 0 ? (
                <div className="dash-empty">
                  <p>Você ainda não cadastrou nenhum aparelho.</p>
                  <p>Adicione a geladeira, o chuveiro ou a TV para ver quanto cada um gasta por mês.</p>
                </div>
              ) : (
                <ul className="meter-list">
                  {devices.map((d) => (
                    <MeterRow
                      key={d.id}
                      label={d.name}
                      sublabel={d.category}
                      value={d.kwh}
                      max={top.kwh}
                      share={totalKwh ? d.kwh / totalKwh : 0}
                      cost={d.kwh * price}
                      onDelete={() => deleteDevice(d)}
                    />
                  ))}
                </ul>
              )}
              <button type="button" className="figma-button figma-button--small" onClick={() => setModalOpen(true)}>
                + Aparelho
              </button>
            </div>
          </section>

          {/* Categorias */}
          <section className="dash-card" aria-labelledby="category-title">
            <header className="dash-card__header">
              <h2 id="category-title">Por categoria</h2>
            </header>
            <div className="dash-card__body">
              {byCategory.length === 0 ? (
                <p className="dash-empty">Sem dados ainda.</p>
              ) : (
                <ul className="meter-list meter-list--compact">
                  {byCategory.map((c) => (
                    <MeterRow
                      key={c.name}
                      label={c.name}
                      value={c.kwh}
                      max={byCategory[0].kwh}
                      share={totalKwh ? c.kwh / totalKwh : 0}
                      cost={c.kwh * price}
                    />
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Dica + tarifa */}
          <section className="dash-card" aria-labelledby="tip-title">
            <header className="dash-card__header">
              <h2 id="tip-title">Dica para economizar</h2>
            </header>
            <div className="dash-card__body dash-tip">
              <p>{TIPS[topCategory] ?? TIPS.Outros}</p>
              {top && price > 0 && (
                <p className="dash-tip__saving">
                  Usar <strong>{top.name}</strong> 20% menos economiza cerca de{" "}
                  <strong>{brl.format(top.kwh * 0.2 * price)}</strong> por mês.
                </p>
              )}
              <PillInput
                id="dashboard-tariff"
                className="calculator-tariff"
                label="R$/kWh"
                type="number"
                step="0.01"
                min="0"
                value={tariff}
                onChange={(e) => changeTariff(e.target.value)}
              />
              <Link className="dash-link" to="/calculate">
                Fazer um cálculo rápido →
              </Link>
            </div>
          </section>
        </div>
      </div>

      {modalOpen && (
        <ItemModal
          title="Adicionar aparelho"
          categories={CATEGORIES}
          error={modalError}
          onSubmit={addDevice}
          onClose={closeModal}
        />
      )}
    </main>
  );
}
