/* eslint-disable react/prop-types */
import { forwardRef } from "react";

// Campo do Figma: barra cinza com o rótulo numa "pílula" azul à esquerda.
// Use as="select" (com <option> como filhos) para uma lista de opções.
const PillInput = forwardRef(function PillInput({ id, label, className = "", as: Field = "input", children, ...fieldProps }, ref) {
  return (
    <div className={`pill-input ${className}`}>
      <label className="pill-input__label" htmlFor={id}>
        {label}
      </label>
      <Field className="pill-input__field" id={id} ref={ref} {...fieldProps}>
        {children}
      </Field>
    </div>
  );
});

export default PillInput;
