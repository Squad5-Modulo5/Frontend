/* eslint-disable react/prop-types */
import ecoelektLogo from "../../assets/logo/ecoelekt.logo.svg";
import ecoelektSymbol from "../../assets/logo/ecoelekt.simbulo.svg";

// Layout das telas de autenticação (Figma: "MacBook Pro 16 - 2" e "- 3"):
// fundo azul, ilustração grande à direita, símbolo no canto e cartão à esquerda.
export default function AuthLayout({ title, image, imageVariant = "login", children }) {
  return (
    <main className="auth-page">
      <img className={`auth-illustration auth-illustration--${imageVariant}`} src={image} alt="" aria-hidden="true" />
      <img className="auth-symbol" src={ecoelektSymbol} alt="" aria-hidden="true" />

      <section className="auth-card">
        <header className="auth-card__header">
          <img className="auth-card__logo" src={ecoelektLogo} alt="Ecoelekt" />
        </header>
        <div className="auth-card__body">
          <h1 className="auth-card__title">{title}</h1>
          {children}
        </div>
      </section>
    </main>
  );
}
