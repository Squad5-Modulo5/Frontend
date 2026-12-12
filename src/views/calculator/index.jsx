import { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";
import blogFetch from "../../axios/config";
import ItemModal from "../../components/calculator/ItemModal";
import PillInput from "../../components/auth/PillInput";
import editIcon from "../../assets/icons/edit.svg";
import calculatorIllustration from "../../assets/pokemons/eletric_pokemonsecond.png";

// Tela "calculator" do Figma (frames 118:99 / 118:35 e lista 118:136).
// Os itens ficam salvos no navegador; o consumo de cada um é calculado pelo backend.
const STORAGE_KEY = "ecoelekt:calculator";
const DEFAULT_TARIFF = 0.8; // R$ por kWh — o usuário pode alterar

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const kwh = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { items: saved?.items ?? [], tariff: saved?.tariff ?? DEFAULT_TARIFF };
  } catch {
    return { items: [], tariff: DEFAULT_TARIFF };
  }
}

export default function Calculator() {
  const [{ items, tariff }, setState] = useState(loadState);
  const [modal, setModal] = useState(null); // null | { item?: item }
  const [modalError, setModalError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, tariff }));
  }, [items, tariff]);

  const closeModal = useCallback(() => {
    setModal(null);
    setModalError("");
  }, []);

  const saveItem = async (values) => {
    setModalError("");
    try {
      const { data } = await blogFetch.post("/consumpition/noreletion", {
        Measurement: "W",
        power: values.power,
        duration: values.duration,
        days: values.days,
      });
      const saved = {
        id: modal.item?.id ?? crypto.randomUUID(),
        name: values.name.trim(),
        power: values.power,
        duration: values.duration,
        days: values.days,
        kwh: Number(data.resultConsumption),
      };
      setState((s) => ({
        ...s,
        items: modal.item ? s.items.map((i) => (i.id === saved.id ? saved : i)) : [...s.items, saved],
      }));
      closeModal();
    } catch (err) {
      const msg = err instanceof AxiosError ? err.response?.data?.message : null;
      setModalError(msg || "Não foi possível calcular agora. Verifique se o backend está rodando.");
    }
  };

  const deleteItem = () => {
    setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== modal.item.id) }));
    closeModal();
  };

  const totalKwh = items.reduce((sum, i) => sum + i.kwh, 0);
  const totalCost = totalKwh * (Number(tariff) || 0);

  return (
    <main className="calculator-page">
      <img className="calculator-illustration" src={calculatorIllustration} alt="" aria-hidden="true" />

      <section className="calculator-card" aria-labelledby="calculator-title">
        <header className="calculator-card__header">
          <h1 id="calculator-title">Calculadora</h1>
        </header>

        <div className="calculator-card__body">
          {items.length > 0 && (
            <ul className="calculator-list">
              {items.map((item) => (
                <li key={item.id} className="calculator-item">
                  <span className="calculator-item__name">{item.name}</span>
                  <span className="calculator-item__kwh">{kwh.format(item.kwh)} kWh</span>
                  <button
                    type="button"
                    className="calculator-item__edit"
                    onClick={() => setModal({ item })}
                    aria-label={`Editar ${item.name}`}
                  >
                    <img src={editIcon} alt="" width="50" height="50.2617" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button type="button" className="calculator-add" onClick={() => setModal({})}>
            + Adicionar item
          </button>

          {items.length > 0 && (
            <>
              <p className="calculator-total">
                Total: {kwh.format(totalKwh)} kWh | {brl.format(totalCost)}
              </p>
              <PillInput
                id="tariff"
                className="calculator-tariff"
                label="R$/kWh"
                type="number"
                step="0.01"
                min="0"
                value={tariff}
                onChange={(e) => setState((s) => ({ ...s, tariff: e.target.value }))}
              />
            </>
          )}
        </div>
      </section>

      {modal && (
        <ItemModal
          item={modal.item}
          error={modalError}
          onSubmit={saveItem}
          onDelete={deleteItem}
          onClose={closeModal}
        />
      )}
    </main>
  );
}
