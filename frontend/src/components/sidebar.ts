import { LitElement, css, html } from "lit";
import type { DashboardSection, Language } from "../contracts";
import { sectionTitle } from "../translations";

const sections: DashboardSection[] = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
  "events",
  "control",
  "diagnostics",
];

export class MiningSidebar extends LitElement {
  public section: DashboardSection = "overview";
  public language: Language = "en";

  public static properties = {
    section: { type: String },
    language: { type: String },
  };

  public static styles = css`
    nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px;
    }
    button {
      background: transparent;
      border: 0;
      border-radius: 8px;
      color: var(--secondary-text-color);
      cursor: pointer;
      font: inherit;
      padding: 10px 12px;
      text-align: left;
    }
    button:hover {
      background: color-mix(in srgb, var(--primary-color) 8%, transparent);
      color: var(--primary-text-color);
    }
    button[aria-current="page"] {
      background: color-mix(in srgb, var(--primary-color) 16%, transparent);
      color: var(--primary-color);
      font-weight: 500;
    }
    @media (max-width: 700px) {
      nav {
        flex-direction: row;
        overflow-x: auto;
      }
      button {
        flex: 0 0 auto;
      }
    }
  `;

  protected render() {
    return html`<nav aria-label=${this.language === "de" ? "Bereiche" : "Sections"}>
      ${sections.map(
        (section) =>
          html`<button
            type="button"
            aria-current=${section === this.section ? "page" : "false"}
            @click=${() =>
              this.dispatchEvent(
                new CustomEvent<DashboardSection>("section-change", {
                  detail: section,
                  bubbles: true,
                  composed: true,
                }),
              )}
          >
            ${sectionTitle(section, this.language)}
          </button>`,
      )}
    </nav>`;
  }
}

if (!customElements.get("mining-sidebar")) {
  customElements.define("mining-sidebar", MiningSidebar);
}
