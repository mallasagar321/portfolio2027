import { useState } from "react";
import { nowTabs } from "../content/now";
import ArchitectureDiagram from "./ArchitectureDiagram";
import SectionTitle from "./SectionTitle";

export default function NowBuilding() {
  const [active, setActive] = useState(nowTabs[0].id);
  const tab = nowTabs.find((item) => item.id === active) ?? nowTabs[0];

  return (
    <section id="now" className="page-section">
      <div className="wrap split">
        <div>
          <SectionTitle
            index="01.1"
            label="RIGHT NOW"
            title="Currently building and learning."
            description="A live snapshot of what I am working on, what I am studying and where I am heading."
          />
          <div className="filters now-tabs" role="tablist" aria-label="Current activity">
            {nowTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`now-tab-${item.id}`}
                aria-selected={active === item.id}
                aria-controls="now-panel"
                aria-pressed={undefined}
                onClick={() => setActive(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div id="now-panel" role="tabpanel" aria-labelledby={`now-tab-${tab.id}`}>
            <ul className="panel now-list">
              {tab.items.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="panel now-diagram" data-reveal>
          <p className="eyebrow">
            <span>//</span> HOW THIS SITE WORKS
          </p>
          <ArchitectureDiagram />
        </div>
      </div>
    </section>
  );
}
