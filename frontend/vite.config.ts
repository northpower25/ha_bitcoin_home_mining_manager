import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  const isCard = mode === "card";
  return {
    build: {
      outDir:
        "../custom_components/bitcoin_home_mining_manager/frontend/dist",
      emptyOutDir: !isCard,
      sourcemap: false,
      lib: {
        entry: `src/entries/${isCard ? "mining-card" : "mining-dashboard"}.ts`,
        formats: ["es"],
        fileName: () => (isCard ? "mining-card.js" : "mining-dashboard.js"),
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
          banner: "/*! Bitcoin Home Mining Manager Frontend v0.2.0 */",
        },
      },
    },
  };
});
