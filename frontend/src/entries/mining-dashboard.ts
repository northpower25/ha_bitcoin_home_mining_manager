import { MiningDashboard } from "../components/dashboard";

if (!customElements.get("mining-dashboard")) {
  customElements.define("mining-dashboard", MiningDashboard);
}

export { MiningDashboard };
