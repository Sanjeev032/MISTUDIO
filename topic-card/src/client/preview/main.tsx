/// <reference types="vite/client" />
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { TopicCard } from "../features/speaking/TopicCard";

function Preview() {
  const [run, setRun] = useState(0);
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", gap: "2rem", background: "#eef1f4" }}>
      <TopicCard key={run} topic="Can women be better managers than men?" />
      <button type="button" onClick={() => setRun(run + 1)}>Replay</button>
    </main>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<StrictMode><Preview /></StrictMode>);
