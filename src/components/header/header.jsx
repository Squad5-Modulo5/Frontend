/* eslint-disable react/prop-types */
import ecoelektLogo from "../../assets/logo/ecoelekt.logo.svg";
import { Link, NavLink } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";

// links: [{ to, label }]
// action: { label, to } para um link, ou { label, onClick } para um botão (ex.: Sair)
export default function Header({ links, action }) {
  return (
    <Navbar expand="lg" className="header">
      <Container className="d-flex justify-content-between align-items-center">
        <Navbar.Brand as={Link} to="/">
          <img id="header-logo" src={ecoelektLogo} alt="Ecoelekt" className="d-inline-block align-top" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav" className="Navbar">
          <Nav className="header-links text-center mx-auto">
            {links.map((link) => (
              <Nav.Link key={link.to} as={NavLink} to={link.to} end>
                {link.label}
              </Nav.Link>
            ))}
          </Nav>
          {action.to ? (
            <Link className="header-action" to={action.to}>
              {action.label}
            </Link>
          ) : (
            <button type="button" className="header-action" onClick={action.onClick}>
              {action.label}
            </button>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
