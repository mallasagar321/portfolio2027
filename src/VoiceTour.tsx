import { useEffect, useRef, useState, useImperativeHandle } from "react";
import type { FormEvent, Ref } from "react";
import { portfolioAnswer, tourFacts, tourStops } from "./tourContent";
import type { TourAnswerProvider } from "./tourContent";

type Mode =
  | "ready"
  | "tour"
  | "paused"
  | "permission"
  | "listening"
  | "thinking"
  | "answer"
  | "finished";
export type VoiceTourHandle = { start: (origin: HTMLElement) => void };
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult:
    | ((event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};
const symbols = {
  spark: <path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z" />,
  mic: (
    <>
      <rect x="9" y="2" width="6" height="13" rx="3" />
      <path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  play: <path d="m8 5 12 7-12 7Z" />,
  pause: <path d="M9 5v14m6-14v14" />,
  skip: <path d="m5 5 11 7-11 7Zm14 0v14" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  send: <path d="M4 12h15m-6-6 6 6-6 6" />,
};
function Symbol({ name, size = 18 }: { name: keyof typeof symbols; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {symbols[name]}
    </svg>
  );
}

const readyCaption = "Start for a narrated walkthrough, or ask about Sagar’s published portfolio.";
const micHint = "Voice input is unavailable here. You can still type a question.";
const stateLabels: Record<Mode, string> = {
  ready: "Ready",
  tour: "On tour",
  paused: "Paused",
  permission: "Awaiting microphone",
  listening: "Listening",
  thinking: "Finding an answer",
  answer: "Answering",
  finished: "Tour complete",
};

export default function VoiceTour({
  ref,
  answerProvider,
}: {
  ref: Ref<VoiceTourHandle>;
  answerProvider?: TourAnswerProvider;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("ready");
  const [index, setIndex] = useState<number | null>(null);
  const [caption, setCaption] = useState(readyCaption);
  const [note, setNote] = useState("");
  const [question, setQuestion] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const current = useRef<number | null>(null);
  const audioEnabled = useRef(false);
  const ticket = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const recognition = useRef<Recognition | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const context = useRef<AudioContext | null>(null);
  const frame = useRef(0);
  const request = useRef<AbortController | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const origin = useRef<HTMLElement | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const meter = useRef<HTMLDivElement>(null);

  function releaseMic() {
    cancelAnimationFrame(frame.current);
    if (recognition.current) {
      const recognizer = recognition.current;
      recognition.current = null;
      recognizer.onresult = recognizer.onerror = recognizer.onend = null;
      recognizer.abort();
    }
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    void context.current?.close().catch(() => {});
    context.current = null;
    meter.current?.style.removeProperty("--mic-level");
  }

  function cancelWork() {
    ticket.current += 1;
    window.clearTimeout(timer.current);
    request.current?.abort();
    request.current = null;
    releaseMic();
    if (utterance.current) {
      utterance.current.onend =
        utterance.current.onerror =
        utterance.current.onboundary =
        utterance.current.onstart =
          null;
      utterance.current = null;
      window.speechSynthesis?.cancel();
    }
  }

  useEffect(() => () => cancelWork(), []);
  useEffect(() => {
    if (open) heading.current?.focus({ preventScroll: true });
  }, [open]);

  function interrupt() {
    cancelWork();
    setSpeaking(false);
    setHighlight(0);
  }

  function narrate(text: string, done: () => void) {
    const id = ticket.current;
    setCaption(text);
    setHighlight(0);
    const readingTime = Math.max(3000, text.split(/\s+/).length * 345);
    function finish() {
      if (ticket.current !== id) return;
      window.clearTimeout(timer.current);
      setSpeaking(false);
      timer.current = window.setTimeout(() => {
        if (ticket.current === id) done();
      }, 650);
    }
    function useCaptions() {
      if (ticket.current !== id) return;
      window.clearTimeout(timer.current);
      setSpeaking(false);
      setNote("Spoken audio isn’t available. The tour will continue with captions.");
      timer.current = window.setTimeout(finish, readingTime);
    }
    if (!audioEnabled.current) {
      finish();
      return;
    }
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      useCaptions();
      return;
    }
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-US";
    line.rate = 0.96;
    const voices = window.speechSynthesis.getVoices().filter(({ lang }) => /^en[-_]/i.test(lang));
    const voice =
      voices.find(({ name }) => /natural|enhanced|premium|neural/i.test(name)) ??
      voices.find(({ lang }) => lang === "en-US") ??
      voices[0];
    if (voice) {
      line.voice = voice;
      line.lang = voice.lang;
    }
    line.onstart = () => {
      if (ticket.current !== id) return;
      window.clearTimeout(timer.current);
      setSpeaking(true);
      timer.current = window.setTimeout(
        () => {
          line.onstart = line.onend = line.onerror = line.onboundary = null;
          window.speechSynthesis.cancel();
          finish();
        },
        readingTime * 2 + 7000,
      );
    };
    line.onboundary = (event) => {
      if (ticket.current === id) setHighlight(event.charIndex);
    };
    line.onend = finish;
    line.onerror = useCaptions;
    utterance.current = line;
    // Some preview frames accept speak() without starting it. Don't strand the tour.
    timer.current = window.setTimeout(() => {
      line.onstart = line.onend = line.onerror = line.onboundary = null;
      window.speechSynthesis.cancel();
      useCaptions();
    }, 2200);
    try {
      window.speechSynthesis.speak(line);
    } catch {
      useCaptions();
    }
  }

  function showStop(next: number, scroll = true) {
    interrupt();
    setNote("");
    if (next >= tourStops.length) {
      current.current = null;
      setIndex(null);
      setMode("finished");
      setCaption(
        "That’s the end of the tour. Thanks for visiting! You can still ask a question or replay the tour.",
      );
      return;
    }
    const stop = tourStops[next];
    current.current = next;
    setIndex(next);
    setMode("tour");
    if (scroll)
      document
        .getElementById(stop.id)
        ?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
          block: "start",
        });
    narrate(stop.text, () => showStop(next + 1));
  }

  function start(from?: HTMLElement) {
    if (from) origin.current = from;
    audioEnabled.current = true;
    setOpen(true);
    showStop(0);
  }
  useImperativeHandle(ref, () => ({ start }));

  function end(close = false) {
    interrupt();
    current.current = null;
    setIndex(null);
    setMode("ready");
    setCaption(readyCaption);
    setNote("");
    if (close) {
      audioEnabled.current = false;
      setOpen(false);
      setQuestion("");
      requestAnimationFrame(() => {
        const target = origin.current?.isConnected ? origin.current : launcher.current;
        target?.focus({ preventScroll: true });
      });
    }
  }

  function pause() {
    interrupt();
    setMode(current.current === null ? "ready" : "paused");
    setNote(
      current.current === null
        ? "Answer stopped."
        : "Tour paused. Resume to replay this stop, or skip ahead.",
    );
  }

  async function ask(input: string) {
    const text = input.trim().slice(0, 400);
    if (!text) return;
    interrupt();
    setQuestion("");
    setMode("thinking");
    setCaption(text);
    setNote("");
    let answer = portfolioAnswer(text);
    const id = ticket.current;
    if (answerProvider) {
      const controller = new AbortController();
      request.current = controller;
      try {
        answer =
          (await answerProvider({ question: text, facts: tourFacts, signal: controller.signal }))
            .trim()
            .slice(0, 1500) || answer;
      } catch {
        /* Keep the portfolio-only answer when the optional provider is unavailable. */
      }
    }
    if (ticket.current !== id) return;
    setMode("answer");
    narrate(answer, () => setMode(current.current === null ? "ready" : "paused"));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  async function listen() {
    if (mode === "listening" || mode === "permission") {
      pause();
      return;
    }
    interrupt();
    const browser = window as Window & {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const SpeechRecognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!SpeechRecognition || !navigator.mediaDevices?.getUserMedia) {
      setMode(current.current === null ? "ready" : "paused");
      setNote(micHint);
      return;
    }
    audioEnabled.current = true;
    setMode("permission");
    setCaption("Allow microphone access to ask a question aloud.");
    setNote("Speech recognition may be processed by your browser’s speech service.");
    const id = ticket.current;
    const stillCurrent = () => ticket.current === id;
    function fail(message: string) {
      if (!stillCurrent()) return;
      interrupt();
      setMode(current.current === null ? "ready" : "paused");
      setNote(message);
      setCaption("Ask me about Sagar’s projects, skills, education, or contact information.");
    }
    try {
      const audio = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!stillCurrent()) {
        audio.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = audio;
      try {
        const audioContext = new AudioContext();
        context.current = audioContext;
        void audioContext.resume().catch(() => {});
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        audioContext.createMediaStreamSource(audio).connect(analyser);
        const waveform = new Uint8Array(analyser.fftSize);
        const sample = () => {
          if (!stillCurrent()) return;
          analyser.getByteTimeDomainData(waveform);
          const rms = Math.sqrt(
            waveform.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / waveform.length,
          );
          meter.current?.style.setProperty("--mic-level", `${0.15 + Math.min(rms * 5, 1)}`);
          frame.current = requestAnimationFrame(sample);
        };
        sample();
      } catch {
        /* Speech recognition can still work without a volume meter. */
      }
      const engine = new SpeechRecognition();
      recognition.current = engine;
      engine.lang = "en-US";
      engine.interimResults = true;
      engine.onresult = ({ results }) => {
        if (!stillCurrent()) return;
        const last = results[results.length - 1];
        const transcript = last?.[0].transcript.trim();
        if (!transcript) return;
        if (last.isFinal) void ask(transcript);
        else setCaption(transcript);
      };
      engine.onerror = ({ error }) =>
        fail(
          error === "not-allowed" || error === "service-not-allowed"
            ? "Microphone or speech-service permission was denied. You can type instead."
            : "Speech recognition couldn’t complete. Try again or type your question.",
        );
      engine.onend = () => fail("I didn’t catch a complete question. Try again or type it below.");
      engine.start();
      setMode("listening");
      setCaption("Listening… Ask one question at a time.");
      timer.current = window.setTimeout(
        () => fail("Listening timed out. Try again or type your question."),
        20000,
      );
    } catch (error) {
      fail(
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "Microphone access was denied or blocked. You can type instead."
          : micHint,
      );
    }
  }

  const micBusy = mode === "listening" || mode === "permission";
  const active = mode === "tour" || mode === "answer" || mode === "thinking";
  const currentStop = index === null ? null : tourStops[index];
  const nextWord = highlight > 0 ? caption.indexOf(" ", highlight) : -1;

  return (
    <aside className="voice-assistant" aria-label="Portfolio voice assistant">
      {open ? (
        <div
          className="voice-panel"
          id="voice-tour-panel"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              end(true);
            }
          }}
        >
          <header className="voice-header">
            <span className="voice-avatar">
              <Symbol name="spark" size={24} />
            </span>
            <div>
              <p className="voice-kicker">PORTFOLIO ASSISTANT</p>
              <h2 ref={heading} tabIndex={-1}>
                AI Tour Guide
              </h2>
            </div>
            <button
              type="button"
              className="voice-icon"
              aria-label="Close voice assistant"
              onClick={() => end(true)}
            >
              <Symbol name="close" />
            </button>
          </header>
          <div className="voice-content">
            <div className="voice-status">
              <span>
                <i />
                {stateLabels[mode]}
              </span>
              <span>
                {currentStop
                  ? `${String(index! + 1).padStart(2, "0")} / ${String(tourStops.length).padStart(2, "0")}`
                  : "GUIDED TOUR"}
              </span>
            </div>
            {currentStop && (
              <div
                className="voice-progress"
                aria-label={`Tour stop ${index! + 1} of ${tourStops.length}: ${currentStop.label}`}
              >
                {tourStops.map((stop, i) => (
                  <span key={stop.id} data-reached={i <= index!} />
                ))}
              </div>
            )}
            <div className="voice-caption">
              <div className="voice-caption-head">
                <span>{currentStop ? currentStop.label : "Live captions"}</span>
                <div
                  ref={meter}
                  className="voice-meter"
                  data-speaking={speaking}
                  data-listening={mode === "listening"}
                  aria-hidden="true"
                >
                  {[7, 13, 9, 21, 15, 10, 16, 7, 12].map((height, i) => (
                    <i key={i} style={{ height, animationDelay: `${i * -72}ms` }} />
                  ))}
                </div>
              </div>
              <p aria-live="polite" aria-atomic="true" className="sr-only">
                {caption}
              </p>
              <p aria-hidden="true">
                {highlight > 0 && speaking ? (
                  <>
                    {caption.slice(0, highlight)}
                    <mark>
                      {caption.slice(highlight, nextWord < 0 ? caption.length : nextWord)}
                    </mark>
                    {nextWord >= 0 && caption.slice(nextWord)}
                  </>
                ) : (
                  caption
                )}
              </p>
            </div>
            <div className="voice-controls">
              {index === null && !active && !micBusy && (
                <button
                  type="button"
                  className="button button-primary button-small"
                  onClick={() => start()}
                >
                  <Symbol name="play" size={16} />
                  {mode === "finished" ? "Replay Tour" : "Start AI Tour"}
                </button>
              )}
              {active && (
                <button type="button" className="button button-small" onClick={pause}>
                  <Symbol name="pause" size={15} />
                  {mode === "tour" ? "Pause" : "Stop answer"}
                </button>
              )}
              {index !== null && !active && !micBusy && (
                <button
                  type="button"
                  className="button button-small"
                  onClick={() => showStop(index)}
                >
                  <Symbol name="play" size={15} />
                  Resume
                </button>
              )}
              {index !== null && (
                <>
                  <button
                    type="button"
                    className="button button-small"
                    onClick={() => showStop(index + 1)}
                  >
                    <Symbol name="skip" size={15} />
                    Skip
                  </button>
                  <button type="button" className="button button-small" onClick={() => end()}>
                    <Symbol name="stop" size={14} />
                    End Tour
                  </button>
                </>
              )}
            </div>
            <form className="voice-form" onSubmit={submit}>
              <button
                type="button"
                className="voice-icon voice-mic"
                aria-label={micBusy ? "Stop listening" : "Ask with the microphone"}
                aria-pressed={micBusy}
                title={micBusy ? "Stop listening" : "Ask with the microphone"}
                onClick={() => void listen()}
              >
                <Symbol name={micBusy ? "stop" : "mic"} />
              </button>
              <input
                type="text"
                aria-label="Ask about Sagar’s portfolio"
                placeholder="Ask about this portfolio…"
                maxLength={400}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
              />
              <button
                type="submit"
                className="voice-icon"
                aria-label="Send question"
                disabled={!question.trim()}
              >
                <Symbol name="send" />
              </button>
            </form>
            <p className="voice-note" role="status">
              {note || "Portfolio-only answers · Mic is off until you request it."}
            </p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          ref={launcher}
          className="voice-launcher"
          onClick={(event) => {
            origin.current = event.currentTarget;
            setOpen(true);
          }}
        >
          <span className="voice-avatar">
            <Symbol name="spark" size={22} />
          </span>
          <span>
            <strong>AI Tour Guide</strong>
            <small>EXPLORE BY VOICE</small>
          </span>
        </button>
      )}
    </aside>
  );
}
