export type EndpointKey = "fc" | "periodicals" | "contracts" | "shell" | "coop" | "qcoop";

export interface EndpointInfo {
  key: EndpointKey;
  path: string;
  authenticatedWrapper: boolean;
  description: string;
  stateChanging: boolean;
}

export const ENDPOINTS: EndpointInfo[] = [
  { key: "fc", path: "/ei/bot_first_contact", authenticatedWrapper: false, description: "Full player backup blob.", stateChanging: false },
  { key: "periodicals", path: "/ei/get_periodicals", authenticatedWrapper: true, description: "Rotating server content feed.", stateChanging: false },
  { key: "contracts", path: "/ei_ctx/get_contracts_archive", authenticatedWrapper: true, description: "Contracts archive feed.", stateChanging: false },
  { key: "shell", path: "/ei/get_shell_showcase", authenticatedWrapper: false, description: "Shell showcase listing set.", stateChanging: false },
  { key: "coop", path: "/ei/coop_status_bot", authenticatedWrapper: true, description: "Co-op status (bot endpoint).", stateChanging: false },
  { key: "qcoop", path: "/ei/query_coop", authenticatedWrapper: false, description: "Query co-op endpoint.", stateChanging: false }
];
