/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import PillInput from "../auth/PillInput";

// Modal "Adicionar item" do Figma (nó 118:132): 4 campos em pílula,
// botão "criar" amarelo e "X" para fechar.
// title permite trocar o texto ("Adicionar aparelho"); categories mostra o campo de categoria.
export default function ItemModal({ item, error, onSubmit, onDelete, onClose, title = "Adicionar item", categories }) {
  const editing = Boolean(item);
  const { register, handleSubmit, formState, setFocus } = useForm({
    defaultValues: item ?? { name: "", category: categories?.[0] ?? "", power: "", duration: "", days: "30" },
  });

  useEffect(() => {
    setFocus("name");
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, setFocus]);

  const number = { valueAsNumber: true, required: true, min: 0 };

  return (
    <div className="modal-backdrop-eco" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="item-modal-title">
        <button type="button" className="modal-card__close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <h2 id="item-modal-title" className="modal-card__title">
          {editing ? "Editar item" : title}
        </h2>

        <form className="modal-card__form" onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-card__fields">
            <PillInput {...register("name", { required: true })} id="item-name" label="Nome" placeholder="Geladeira" required />
            {categories && (
              <PillInput as="select" {...register("category", { required: true })} id="item-category" label="Tipo" required>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </PillInput>
            )}
            <PillInput
              {...register("power", number)}
              id="item-power"
              label="Watts"
              type="number"
              step="0.01"
              min="0"
              placeholder="150"
              required
            />
            <PillInput
              {...register("duration", { ...number, max: 24 })}
              id="item-duration"
              label="Horas/dia"
              type="number"
              step="0.01"
              min="0"
              max="24"
              placeholder="8"
              required
            />
            <PillInput
              {...register("days", { ...number, max: 31 })}
              id="item-days"
              label="Dias/mês"
              type="number"
              step="1"
              min="0"
              max="31"
              placeholder="30"
              required
            />
          </div>

          <div className="modal-card__actions">
            {editing && (
              <button type="button" className="modal-card__delete" onClick={onDelete}>
                Excluir
              </button>
            )}
            <button type="submit" className="figma-button figma-button--small" disabled={formState.isSubmitting}>
              {editing ? "Salvar" : "Criar"}
            </button>
          </div>
        </form>

        {error && (
          <p className="auth-feedback auth-feedback--error modal-card__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
