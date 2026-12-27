import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./TopicCard.module.css";

gsap.registerPlugin(useGSAP);

/** Face following belongs on a wrapper around this component, never on the card. */
export function TopicCard({ topic }: { topic: string }) {
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline()
          .fromTo(
            "[data-card]",
            { autoAlpha: 0, yPercent: -70, rotationX: -8, rotation: -6 },
            { autoAlpha: 1, yPercent: 0, rotationX: 0, rotation: -2, duration: 0.5, ease: "back.out(1.4)" },
          )
          .fromTo(
            "[data-word]",
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", stagger: 0.04 },
            "+=0.1",
          );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-card]", { rotation: -2 });
        gsap.fromTo("[data-card]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
      });
    },
    { scope: stage, dependencies: [topic], revertOnUpdate: true },
  );

  return (
    <div ref={stage} className={styles.stage}>
      <div data-card className={styles.card}>
        <p key={topic} className={styles.topic}>
          {topic.split(" ").map((word, i) => (
            <span key={i}>
              <span data-word className={styles.word}>{word}</span>{" "}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
