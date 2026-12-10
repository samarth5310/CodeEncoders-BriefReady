import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

// ESM config under package.json "type": "module" - import the plugins rather than
// letting PostCSS resolve the string ids, which can attach a stale config context.
export default {
  plugins: [tailwindcss(), autoprefixer()],
};
