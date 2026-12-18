import { pixelEngine } from "./pixel-engine";

/**
 * Pixel trail effect over the whole site (see ./pixel-engine.js for how it works).
 *
 * The engine is self-contained JavaScript written straight into the page, so it
 * starts the moment the HTML arrives instead of waiting for the app's scripts
 * to download and React to start.
 */
const INLINE = `(${pixelEngine.toString()})();`;

export default function WaterRipple() {
  return <script dangerouslySetInnerHTML={{ __html: INLINE }} />;
}
