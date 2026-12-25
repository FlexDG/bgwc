import { useEffect, useState } from "react";

/** Counts from 1 to `last`, one per task, so that a large scene is not built in one go and the page can answer. */
export function useSteps(last: number): number {
  const [step, setStep] = useState(1);
  useEffect(() => {
    if (step >= last) return;
    const timer = setTimeout(() => setStep(step + 1));
    return () => clearTimeout(timer);
  }, [step, last]);
  return step;
}
