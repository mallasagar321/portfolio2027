// Configuration for the altitude sickness (AMS) demo.
//
// The demo does NOT predict anything by itself. It sends the form to a model you host and shows
// what comes back. Until `endpoint` is set, the form is visible but the button is disabled.
//
// To connect a model:
//   1. Host an HTTPS endpoint that accepts POST with JSON  { "inputs": { <field id>: value, ... } }
//      and answers with JSON                                { "risk": "low" | "moderate" | "high", "probability": 0.0-1.0 (optional) }
//      Allow cross-origin requests (CORS) from your portfolio's address.
//   2. Put its URL in the VITE_AMS_API_URL environment variable (a .env file or your host's settings).
//   3. Change `fields` below so they match the inputs your model was actually trained on.
//
// The fields below are PLACEHOLDERS using commonly discussed AMS risk factors. They are not taken
// from your trained model, so replace them before connecting anything.

export type AltitudeField =
  | { id: string; label: string; kind: "number"; unit: string; min: number; max: number; step: number; help: string }
  | { id: string; label: string; kind: "choice"; options: { value: string; label: string }[]; help: string };

export const altitudeEndpoint: string = (import.meta.env.VITE_AMS_API_URL as string | undefined) ?? "";

export const altitudeFields: AltitudeField[] = [
  { id: "altitude", label: "Sleeping altitude", kind: "number", unit: "m", min: 0, max: 8850, step: 10, help: "Where you plan to sleep tonight." },
  { id: "dailyGain", label: "Daily sleeping-altitude gain", kind: "number", unit: "m/day", min: 0, max: 2000, step: 10, help: "How much higher you sleep each day." },
  { id: "age", label: "Age", kind: "number", unit: "years", min: 10, max: 90, step: 1, help: "Age in years." },
  {
    id: "previousAms",
    label: "Had altitude sickness before",
    kind: "choice",
    options: [
      { value: "no", label: "No" },
      { value: "yes", label: "Yes" },
    ],
    help: "Any earlier episode of AMS.",
  },
];
