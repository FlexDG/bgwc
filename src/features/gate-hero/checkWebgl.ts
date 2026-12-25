import { testWebgl, type Webgl } from "./testWebgl";

/** Starting the graphics driver can take half a second, so a worker does it while the page stays responsive. */
export function checkWebgl(): Promise<Webgl> {
  const onThisThread = () => testWebgl(document.createElement("canvas"));

  return new Promise((resolve) => {
    if (typeof OffscreenCanvas === "undefined") return resolve(onThisThread());
    const worker = new Worker(new URL("./webgl.worker.ts", import.meta.url), { type: "module" });
    const finish = (answer: Webgl) => {
      worker.terminate();
      resolve(answer);
    };
    // Older Safari has OffscreenCanvas but no WebGL in it, so "none" there says nothing about the page itself.
    worker.onmessage = ({ data }: MessageEvent<Webgl>) => finish(data === "none" ? onThisThread() : data);
    worker.onerror = () => finish(onThisThread());
  });
}
