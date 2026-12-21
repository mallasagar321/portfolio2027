import SectionTitle from "./SectionTitle";

export default function Beyond() {
  return (
    <section id="beyond" className="page-section section-alt">
      <div className="wrap split">
        <div>
          <SectionTitle index="06" label="BEYOND THE CODE" title="The space to experiment." />
          <p className="body-text section-copy">
            I like moving between a sketch, a working interface, and a physical prototype. Figma
            helps me try out ideas early; my web toolkit, ESP32, and Arduino give me ways to make
            them tangible.
          </p>
          <ul className="tags beyond-tags">
            <li>Interface prototyping</li>
            <li>Web experiments</li>
            <li>Working with sensors</li>
          </ul>
        </div>
        <figure className="workspace" data-reveal>
          <img
            src="/workspace.webp"
            alt="Illustration of a developer workspace at night"
            loading="lazy"
          />
          <figcaption>FIG. 02 / WORKSPACE ILLUSTRATION</figcaption>
        </figure>
      </div>
    </section>
  );
}
