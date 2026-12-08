"use client";

import { useEffect, useState } from "react";

interface TypewriterSegment {
  text: string;
  className?: string;
}

function TypewriterInner({
  segments,
  delay = 50,
  deleteSpeed = 60,
  pauseFor = 1500,
  cursor = "|",
}: {
  segments: readonly TypewriterSegment[];
  delay?: number;
  deleteSpeed?: number;
  pauseFor?: number;
  cursor?: string;
}) {
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [charCount, setCharCount] = useState(segments[0]?.text.length ?? 0);
  const [deleting, setDeleting] = useState(true);
  const [started, setStarted] = useState(false);

  const current = segments[segmentIndex] ?? { text: "" };

  useEffect(() => {
    const boot = setTimeout(() => setStarted(true), pauseFor);
    return () => clearTimeout(boot);
  }, [pauseFor]);

  useEffect(() => {
    if (!started || segments.length === 0) return;

    const fullLength = current.text.length;

    if (!deleting && charCount === fullLength) {
      const pause = setTimeout(() => setDeleting(true), pauseFor);
      return () => clearTimeout(pause);
    }

    if (deleting && charCount === 0) {
      const next = setTimeout(() => {
        setDeleting(false);
        setSegmentIndex((prev) => (prev + 1) % segments.length);
      }, delay);
      return () => clearTimeout(next);
    }

    const timer = setTimeout(
      () => {
        setCharCount((prev) => prev + (deleting ? -1 : 1));
      },
      deleting ? deleteSpeed : delay
    );
    return () => clearTimeout(timer);
  }, [started, deleting, charCount, current.text.length, segments.length, delay, deleteSpeed, pauseFor]);

  return (
    <span>
      <span className={current.className}>{current.text.slice(0, charCount)}</span>
      <span className="animate-pulse font-normal text-slate-900 dark:text-white" aria-hidden="true">
        {cursor}
      </span>
    </span>
  );
}

export default function TypewriterText(props: {
  segments: readonly TypewriterSegment[];
  delay?: number;
  deleteSpeed?: number;
  pauseFor?: number;
  cursor?: string;
}) {
  const segmentsKey = props.segments.map((s) => s.text).join("\0");
  return <TypewriterInner key={segmentsKey} {...props} />;
}
