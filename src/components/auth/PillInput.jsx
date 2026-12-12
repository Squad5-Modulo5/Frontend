/* eslint-disable react/prop-types */
import { forwardRef } from "react";

// Campo do Figma: barra cinza com o rótulo numa "pílula" azul à esquerda.
const PillInput = forwardRef(function PillInput({ id, label, className = "", ...inputProps }, ref) {
  return (
    <div className={`pill-input ${className}`}>
      <label className="pill-input__label" htmlFor={id}>
        {label}
      </label>
      <input className="pill-input__field" id={id} ref={ref} {...inputProps} />
    </div>
  );
});

export default PillInput;
