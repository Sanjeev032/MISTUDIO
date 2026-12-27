import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { TopicCard } from "./features/speaking/TopicCard";
import topics from "./topics.json";
import s from "./App.module.css";

type Step = "home" | "setup" | "ready" | "speaking" | "done";
const randomTopic = (not?: string) => {
  const list = topics.filter((t) => t.text !== not);
  return list[Math.floor(Math.random() * list.length)]?.text ?? "Describe your day";
};
const clock = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;

export function App() {
  const [step, setStep] = useState<Step>("home");
  const [minutes, setMinutes] = useState(0);
  const [topic, setTopic] = useState(() => randomTopic());
  const [changed, setChanged] = useState(false);
  const [left, setLeft] = useState(0);
  const [error, setError] = useState("");
  const [audio, setAudio] = useState("");
  const [confirming, setConfirming] = useState(false);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const asking = useRef(false);

  const stopCamera = () => stream.current?.getTracks().forEach((t) => t.stop());
  useEffect(() => stopCamera, []);

  async function openCamera() {
    if (asking.current) return;
    asking.current = true;
    setError("");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: { channelCount: 1 },
      });
      setStep("setup");
    } catch {
      setError("Camera or microphone unavailable. Allow both in your browser’s site settings, close other apps using them, then try again.");
    } finally {
      asking.current = false;
    }
  }

  function record() {
    if (!stream.current) return;
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(new MediaStream(stream.current.getAudioTracks()), { audioBitsPerSecond: 32000 });
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      setAudio(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
      stopCamera();
      setStep("done");
    };
    rec.start(1000);
    recorder.current = rec;
    setStep("speaking");
  }

  const finish = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  // Countdown from timestamps, so background tabs stay accurate.
  useEffect(() => {
    if (step !== "ready" && step !== "speaking") return;
    const seconds = step === "ready" ? 5 : minutes * 60;
    const end = Date.now() + seconds * 1000;
    setLeft(seconds);
    const id = setInterval(() => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(next);
      if (next > 0) return;
      clearInterval(id);
      if (step === "ready") record();
      else finish();
    }, 200);
    return () => clearInterval(id);
  }, [step, minutes]);

  function reset() {
    if (recorder.current) recorder.current.onstop = null;
    finish();
    stopCamera();
    if (audio) URL.revokeObjectURL(audio);
    setAudio("");
    setConfirming(false);
    setChanged(false);
    setTopic(randomTopic(topic));
    setStep("home");
  }

  const live = step === "setup" || step === "ready" || step === "speaking";
  const urgent = step === "speaking" && left <= 30;

  return (
    <MotionConfig reducedMotion="user">
      <main className={s.page}>
        {step === "home" && (
          <section className={s.panel}>
            <h1>How long will you speak?</h1>
            <fieldset className={s.strip}>
              <legend className={s.hidden}>Duration</legend>
              {[1, 3, 5, 10].map((m) => (
                <label key={m} className={s.choice}>
                  <input type="radio" name="minutes" className={s.hidden} checked={minutes === m} onChange={() => setMinutes(m)} />
                  {minutes === m && <motion.span layoutId="pick" className={s.pick} />}
                  <span className={s.label}>{m} min</span>
                </label>
              ))}
            </fieldset>
            <p>Your camera stays on this device. Audio is recorded here and is not uploaded in this version.</p>
            <button className={s.button} disabled={!minutes} onClick={openCamera}>Turn on camera</button>
            {error && <p role="alert">{error}</p>}
          </section>
        )}

        {live && (
          <section className={s.stage}>
            <video className={s.video} autoPlay muted playsInline ref={(v) => { if (v && v.srcObject !== stream.current) v.srcObject = stream.current; }} />
            {step !== "setup" && <div className={s.top}><TopicCard topic={topic} /></div>}
            <div className={s.bar}>
              {step === "setup" && (
                <>
                  <button className={s.button} onClick={() => setStep("ready")}>Show my topic</button>
                  <button className={s.button} onClick={reset}>Back</button>
                </>
              )}
              {step === "ready" && (
                <>
                  <strong className={s.time}>{left}</strong>
                  <button className={s.button} disabled={changed} onClick={() => { setTopic(randomTopic(topic)); setChanged(true); setStep("setup"); }}>Change topic</button>
                </>
              )}
              {step === "speaking" && (
                <>
                  <motion.strong className={urgent ? s.urgent : s.time} animate={{ scale: urgent ? 1.35 : 1 }} role="timer">{clock(left)}</motion.strong>
                  <button className={s.button} onClick={finish}>Stop</button>
                  <button className={s.button} onClick={() => (confirming ? reset() : setConfirming(true))}>{confirming ? "Yes, discard it" : "Cancel"}</button>
                  {confirming && <button className={s.button} onClick={() => setConfirming(false)}>Keep going</button>}
                </>
              )}
            </div>
          </section>
        )}

        {step === "done" && (
          <section className={s.panel}>
            <h1>Listen back</h1>
            <p>{topic}</p>
            <audio controls src={audio} />
            <p><a href={audio} download="my-speech">Download recording</a></p>
            <button className={s.button} onClick={reset}>Practise again</button>
          </section>
        )}
      </main>
    </MotionConfig>
  );
}
