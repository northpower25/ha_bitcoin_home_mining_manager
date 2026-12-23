import { MiningManagerCard } from "../components/mining-card";
import type { LovelaceCardConfig } from "../ha-types";

const cardType = "bitcoin-mining-card";

if (!customElements.get(cardType)) {
  customElements.define(cardType, MiningManagerCard);
}
if (!customElements.get("mining-manager-card")) {
  customElements.define("mining-manager-card", MiningManagerCard);
}

window.customCards = window.customCards ?? [];
window.customCards.push({
  type: cardType,
  name: "Bitcoin Home Mining Manager",
  description: "Read-only mining fleet overview / Schreibgeschützte Mining-Übersicht",
  preview: true,
});

export const createCardElement = (config: LovelaceCardConfig): HTMLElement => {
  const card = document.createElement(cardType) as MiningManagerCard;
  card.setConfig(config);
  return card;
};

export { MiningManagerCard };
