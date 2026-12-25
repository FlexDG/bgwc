import { testWebgl } from "./testWebgl";

/** Starting the graphics driver can take half a second, so a worker does it while the page stays responsive. */
export function hasGoodWebgl(): Promise<boolean> {
  const onThisThread = () => testWebgl(document.createElement("canvas")) ?? false;

  return new Promise((resolve) => {
    if (typeof OffscreenCanvas === "undefined") return resolve(onThisThread());
    const worker = new Worker(new URL("./webgl.worker.ts", import.meta.url), { type: "module" });
    const finish = (answer: boolean) => {
      worker.terminate();
      resolve(answer);
    };
    // Older Safari has OffscreenCanvas but no WebGL in it, so "none" there says nothing about the page itself.
    worker.onmessage = ({ data }: MessageEvent<boolean | null>) => finish(data ?? onThisThread());
    worker.onerror = () => finish(onThisThread());
  });
}
