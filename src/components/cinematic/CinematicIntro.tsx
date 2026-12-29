"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ImageSequenceCanvas } from "./ImageSequenceCanvas";

gsap.registerPlugin(ScrollTrigger);

export function CinematicIntro({
  frameCount = 75,
  startFrame = 16,
}: {
  frameCount?: number;
  startFrame?: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  const handleFirstFrameReady = useCallback(() => setReady(true), []);

  useLayoutEffect(() => {
    if (window.location.hash || window.scrollY === 0) return;

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    void getComputedStyle(root).scrollBehavior;
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previousScrollBehavior;
  }, []);

  useEffect(() => {
    if (!ready || !sectionRef.current) return;
    const section = sectionRef.current;
    const canvas = sectionRef.current.querySelector("canvas") as
      | (HTMLCanvasElement & { __setSequenceProgress?: (progress: number) => void })
      | null;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas?.__setSequenceProgress?.(0);
      const beats = gsap.utils.toArray<HTMLElement>(".cinematic-beat", section);
      beats.forEach((beat, index) => gsap.set(beat, { autoAlpha: index === 0 ? 1 : 0 }));
      return;
    }

    const wordmark = section.querySelector<HTMLElement>(".cinematic-intro__wordmark");
    const beats = gsap.utils.toArray<HTMLElement>(".cinematic-beat", section);
    const thresholds = [0.16, 0.32, 0.42, 0.52, 0.64, 0.82];
    let activeBeatIndex = -1;
    const entrance = gsap.timeline();
    if (wordmark && canvas) {
      entrance
        .fromTo(
          wordmark,
          { y: -window.innerHeight, autoAlpha: 0, scaleY: 1.08 },
          { y: 0, autoAlpha: 1, scaleY: 0.88, duration: 0.62, ease: "power4.in" },
        )
        .to(wordmark, { y: -18, scaleY: 1.03, duration: 0.13, ease: "power2.out" })
        .to(wordmark, { y: 0, scaleY: 1, duration: 0.28, ease: "bounce.out" })
        .fromTo(
          canvas,
          { y: -window.innerHeight * 0.9, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, ease: "power4.in" },
          0.7,
        )
        .to(canvas, { y: -24, duration: 0.12, ease: "power2.out" })
        .to(canvas, { y: 0, duration: 0.3, ease: "bounce.out" });
    }

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom top",
      scrub: 0.6,
      pin: canvasWrapRef.current,
      pinSpacing: false,
      anticipatePin: 1,
      onUpdate: (self) => {
        canvas?.__setSequenceProgress?.(self.progress);
        gsap.set(section.querySelector(".cinematic-intro__wordmark"), {
          autoAlpha: gsap.utils.clamp(0, 1, 1 - self.progress / 0.16),
        });
        const colorStops: [number, string][] = [
          [0, "#203426"],
          [0.28, "#211711"],
          [0.58, "#111513"],
          [0.82, "#203426"],
          [1, "#D8B66B"],
        ];
        let start = colorStops[0];
        let end = colorStops[colorStops.length - 1];
        for (let index = 0; index < colorStops.length - 1; index += 1) {
          if (self.progress >= colorStops[index][0] && self.progress <= colorStops[index + 1][0]) {
            start = colorStops[index];
            end = colorStops[index + 1];
            break;
          }
        }
        const localProgress =
          ((end[0] as number) - (start[0] as number)) === 0
            ? 0
            : (self.progress - (start[0] as number)) / ((end[0] as number) - (start[0] as number));
        const startRgb = gsap.utils.interpolate(start[1] as string, end[1] as string, localProgress);
        gsap.set(canvasWrapRef.current, { backgroundColor: startRgb });
        let nextBeatIndex = -1;
        thresholds.forEach((threshold, index) => {
          if (self.progress >= threshold) nextBeatIndex = index;
        });
        if (nextBeatIndex !== activeBeatIndex) {
          activeBeatIndex = nextBeatIndex;
          beats.forEach((beat, index) => {
            const active = index === activeBeatIndex;
            beat.classList.toggle("is-active", active);
            gsap.to(beat, {
              autoAlpha: active ? 1 : 0,
              y: active ? 0 : 18,
              duration: 0.35,
              overwrite: true,
              ease: "power2.out",
            });
          });
        }
      },
    });

    gsap.to(sectionRef.current.querySelector(".sequence-fade"), {
      opacity: 0,
      duration: 0.5,
      ease: "power2.out",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=15%",
        scrub: true,
      },
    });

    trigger.update();

    return () => {
      entrance.kill();
      trigger.kill();
      gsap.killTweensOf(beats);
      ScrollTrigger.getAll().forEach((item) => {
        if (item.trigger === section) item.kill();
      });
    };
  }, [ready]);

  return (
    <section ref={sectionRef} className={`cinematic-intro ${ready ? "is-ready" : ""}`} aria-label="Kahava cinematic introduction">
      <div ref={canvasWrapRef} className="cinematic-intro__pin">
        <div className="cinematic-intro__wordmark" aria-hidden="true">KAHAVA</div>
        <ImageSequenceCanvas
          frameCount={frameCount}
          startFrame={startFrame}
          onFirstFrameReady={handleFirstFrameReady}
        />
        <div className="sequence-fade" />
        {ready && (
          <div className="cinematic-beats" aria-hidden="true">
            <div className="cinematic-beat cinematic-beat--bean">
              <h2>Character<br />begins here.</h2>
              <h2 className="cinematic-beat__aside">Every cup begins<br />with a story.</h2>
            </div>
            <div className="cinematic-beat cinematic-beat--transform">
              <h2>Texture becomes<br />expression.</h2>
            </div>
            <div className="cinematic-beat cinematic-beat--craft">
              <h2>Crafted with care.<br />Savored slowly.</h2>
            </div>
            <div className="cinematic-beat cinematic-beat--ritual">
              <h2>Measured.<br />Precise. Quiet.</h2>
            </div>
            <div className="cinematic-beat cinematic-beat--pour">
              <h2>Held in<br />the moment.</h2>
            </div>
            <div className="cinematic-beat cinematic-beat--collection">
              <h2>Kahava<br />at home.</h2>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
