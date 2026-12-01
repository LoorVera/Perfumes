import '../styles/contacto.css';

export default function Contactos() {
  return (
    <>
      <h1>Contáctanos</h1>
      <p className="contacto-intro">
        Si tienes alguna pregunta o comentario, no dudes en escribirnos. Estamos aquí para ayudarte a encontrar tu fragancia ideal.
      </p>

      <div className="contacto-grid">
        <section className="contacto-datos">
          <h2>Información</h2>
          <dl>
            <dt>Correo</dt>
            <dd>info@nuestraempresa.com</dd>
            <dt>WhatsApp</dt>
            <dd>+593 90 000 0000</dd>
            <dt>Dirección</dt>
            <dd>Av. de las Esencias 123, Guayaquil</dd>
            <dt>Horario</dt>
            <dd>Lunes a sábado, 9:00 – 19:00</dd>
          </dl>
        </section>

        <form className="contacto-form" action="mailto:info@nuestraempresa.com" method="post" encType="text/plain">
          <h2>Envíanos un mensaje</h2>
          <label htmlFor="nombre">Nombre</label>
          <input id="nombre" name="nombre" required />
          <label htmlFor="correo">Correo</label>
          <input id="correo" name="correo" type="email" required />
          <label htmlFor="mensaje">Mensaje</label>
          <textarea id="mensaje" name="mensaje" required />
          <button type="submit">Enviar correo</button>
        </form>
      </div>
    </>
  );
}
