// Keep the import to testWebgl.ts: importing the file that starts this worker makes the build loop forever.
import { testWebgl } from "./testWebgl";

postMessage(testWebgl(new OffscreenCanvas(1, 1)));
