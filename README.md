# About this project

This is my capstone project, a weather app based off this [YouTube tutorial from Austin Davis](https://www.youtube.com/watch?v=M-iV9R3kLNA&t=16674s). I have used the tutorial as a baseline and will be adding additional functionality to develop my skills.

The application can be accessed here: [Weather app](https://weather-project-cyan-five.vercel.app/)

## Running locally and deploying

The app uses a Vercel Function for weather data and map tiles so the
`OPENWEATHER_API_KEY` stays on the server. Configure that variable as a Secret
for the Development, Preview, and Production environments in Vercel. Redeploy
after changing an environment variable. If a key was previously exposed via
`VITE_API_KEY`, rotate it.

For local development, install dependencies, link the project with
`npx vercel@latest link`, and run `npx vercel@latest dev`. Use the URL printed by
Vercel rather than Vite's direct URL: `npm run dev` alone does not run the
function. If the Development secret is not available locally, set
`OPENWEATHER_API_KEY` in your shell before starting Vercel. Do not commit the key.
Stop any existing `npm run dev` process before starting Vercel; both commands
cannot run Vite for this project at the same time.

The function validates requests and caches map tiles, but it is publicly
accessible. Configure rate limiting in the Vercel Firewall to limit abuse and
unexpected OpenWeather charges.

Run `npm run test:api` with Node.js 22.18 or later to test the proxy.

**This project is for me to learn the following:**

- React with TypeScript
- TanStack Query & fetching (with suspense query)
- Custom hooks
- Error boundaries
- Testing with Vitest
- Tailwind with clsx
- Using shadcn components

> I have intentionally not made the app responsive and sacrificed some aesthetics because I want to focus on nailing the logic. This code has been hand written but I have also lightly used AI to assist with debugging and expediting some boilerplate (mainly with tab autocomplete).

**What's next for me to learn / implement:**

- Use the Activity component where needed
- Make the app fully responsive
- Introduce motion (nice to have)

<!-- <br> -->

<!-- # Setup (boilerplate)

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

## Running tests

Run `npm test` to start Vitest in watch mode, or `npm test -- --run` to run the
tests once. -->
