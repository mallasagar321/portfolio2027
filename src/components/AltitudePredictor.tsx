import { useState } from "react";
import type { FormEvent } from "react";
import { altitudeEndpoint, altitudeFields } from "../content/altitude";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";

type Result = { risk: "low" | "moderate" | "high"; probability?: number };
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; result: Result };

const riskText: Record<Result["risk"], string> = {
  low: "Lower predicted risk",
  moderate: "Moderate predicted risk",
  high: "Higher predicted risk",
};

function isResult(value: unknown): value is Result {
  if (typeof value !== "object" || value === null) return false;
  const { risk, probability } = value as Record<string, unknown>;
  const riskOk = risk === "low" || risk === "moderate" || risk === "high";
  const probabilityOk = probability === undefined || (typeof probability === "number" && probability >= 0 && probability <= 1);
  return riskOk && probabilityOk;
}

export default function AltitudePredictor() {
  const connected = Boolean(altitudeEndpoint);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<State>({ kind: "idle" });

  function validate(): Record<string, string> {
    const found: Record<string, string> = {};
    for (const field of altitudeFields) {
      const raw = (values[field.id] ?? "").trim();
      if (raw === "") {
        found[field.id] = "This field is required.";
      } else if (field.kind === "number") {
        const number = Number(raw);
        if (!Number.isFinite(number)) found[field.id] = "Enter a number.";
        else if (number < field.min || number > field.max) found[field.id] = `Enter a value from ${field.min} to ${field.max} ${field.unit}.`;
      }
    }
    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0 || !connected) return;

    const inputs: Record<string, number | string> = {};
    for (const field of altitudeFields) {
      inputs[field.id] = field.kind === "number" ? Number(values[field.id]) : values[field.id];
    }

    setState({ kind: "loading" });
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(altitudeEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`The prediction service answered with status ${response.status}.`);
      const data: unknown = await response.json();
      if (!isResult(data)) throw new Error("The prediction service sent an answer in an unexpected format.");
      setState({ kind: "done", result: data });
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === "AbortError"
          ? "The prediction service took too long to answer. Please try again."
          : error instanceof Error && error.message.startsWith("The prediction")
            ? error.message
            : "Could not reach the prediction service. Check your connection and try again.";
      setState({ kind: "error", message });
    } finally {
      window.clearTimeout(timer);
    }
  }

  return (
    <section id="altitude-demo" className="page-section section-alt">
      <div className="wrap split">
        <div>
          <SectionTitle
            index="04.1"
            label="LIVE DEMO"
            title="Altitude sickness risk, explained."
            description="An academic demonstration of the machine learning project: enter a trek scenario and a connected model returns a risk level."
          />
          <p className="demo-warning panel" role="note">
            <strong>Not medical advice.</strong> This is a student project and not a medical diagnosis. Altitude sickness can be
            serious. If you feel unwell at altitude, stop climbing, descend and seek medical help.
          </p>
          <p className="body-text section-copy">
            What a result means: the model estimates a risk level from the numbers you enter. It does not know your health, your
            fitness or how you feel on the day, so it can be wrong.
          </p>
        </div>

        <form className="panel demo-form" onSubmit={handleSubmit} noValidate data-reveal>
          {!connected && (
            <p className="demo-status" role="status">
              <Icon name="shield" size={16} /> Model not connected yet. The form below is a preview, and no prediction is made or
              simulated.
            </p>
          )}
          {altitudeFields.map((field) => {
            const error = errors[field.id];
            const describedBy = `${field.id}-help${error ? ` ${field.id}-error` : ""}`;
            return (
              <div className="demo-field" key={field.id}>
                <label htmlFor={`ams-${field.id}`}>
                  {field.label}
                  {field.kind === "number" && <span className="muted"> ({field.unit})</span>}
                </label>
                {field.kind === "number" ? (
                  <input
                    id={`ams-${field.id}`}
                    type="number"
                    inputMode="decimal"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={values[field.id] ?? ""}
                    onChange={(event) => setValues({ ...values, [field.id]: event.target.value })}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                  />
                ) : (
                  <select
                    id={`ams-${field.id}`}
                    value={values[field.id] ?? ""}
                    onChange={(event) => setValues({ ...values, [field.id]: event.target.value })}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                  >
                    <option value="">Select…</option>
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
                <small id={`${field.id}-help`} className="muted">
                  {field.help}
                </small>
                {error && (
                  <small id={`${field.id}-error`} className="demo-error" role="alert">
                    {error}
                  </small>
                )}
              </div>
            );
          })}

          <button type="submit" className="button button-primary" disabled={!connected || state.kind === "loading"}>
            {state.kind === "loading" ? "Checking…" : "Estimate risk"} <Icon name="arrow" size={17} />
          </button>

          <div aria-live="polite">
            {state.kind === "error" && <p className="demo-error">{state.message}</p>}
            {state.kind === "done" && (
              <div className={`demo-result demo-result-${state.result.risk}`}>
                <strong>{riskText[state.result.risk]}</strong>
                {state.result.probability !== undefined && (
                  <span> · model estimate {Math.round(state.result.probability * 100)}%</span>
                )}
                <p className="small-print">This is a model output for demonstration only, not a diagnosis.</p>
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
