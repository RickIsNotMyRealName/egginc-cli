import type protobuf from "protobufjs";
import type { Config } from "../config.js";
import type { Logger } from "../log.js";
import { postDataB64 } from "./client.js";
import { b64encode, decodeMessage } from "../proto/proto.js";
import { ENDPOINTS } from "./endpoints.js";
import { firstContactRequest, getPeriodicalsRequest, basicRequestInfo, coopStatusRequest, queryCoopRequest } from "./requests.js";

export interface FetchResult { rawB64: string; decoded: unknown; }

export async function fetchFirstContact(root: protobuf.Root, cfg: Config, logger: Logger): Promise<FetchResult> {
  const reqType = root.lookupType("ei.EggIncFirstContactRequest");
  const respType = root.lookupType("ei.EggIncFirstContactResponse");
  const reqMsg = firstContactRequest(root, cfg, cfg.eiUserId);
  const reqB64 = b64encode(reqType.encode(reqMsg).finish());

  const ep = ENDPOINTS.find(e => e.key === "fc")!;
  const respB64 = await postDataB64(cfg, ep.path, reqB64, logger);
  return { rawB64: respB64, decoded: decodeMessage(root, respType, respB64, ep.authenticatedWrapper) };
}

export async function fetchPeriodicals(root: protobuf.Root, cfg: Config, logger: Logger): Promise<FetchResult> {
  const reqType = root.lookupType("ei.GetPeriodicalsRequest");
  const respType = root.lookupType("ei.PeriodicalsResponse");
  const reqMsg = getPeriodicalsRequest(root, cfg, cfg.eiUserId);
  const reqB64 = b64encode(reqType.encode(reqMsg).finish());

  const ep = ENDPOINTS.find(e => e.key === "periodicals")!;
  const respB64 = await postDataB64(cfg, ep.path, reqB64, logger);
  return { rawB64: respB64, decoded: decodeMessage(root, respType, respB64, ep.authenticatedWrapper) };
}

export async function fetchContractsArchive(root: protobuf.Root, cfg: Config, logger: Logger): Promise<FetchResult> {
  const reqType = root.lookupType("ei.BasicRequestInfo");
  const respType = root.lookupType("ei.ContractsArchive");
  const reqMsg = basicRequestInfo(root, cfg, cfg.eiUserId);
  const reqB64 = b64encode(reqType.encode(reqMsg).finish());

  const ep = ENDPOINTS.find(e => e.key === "contracts")!;
  const respB64 = await postDataB64(cfg, ep.path, reqB64, logger);
  return { rawB64: respB64, decoded: decodeMessage(root, respType, respB64, ep.authenticatedWrapper) };
}

export async function fetchShellShowcase(root: protobuf.Root, cfg: Config, logger: Logger): Promise<FetchResult> {
  const reqType = root.lookupType("ei.BasicRequestInfo");
  const respType = root.lookupType("ei.ShellShowcaseListingSet");
  const reqMsg = basicRequestInfo(root, cfg, cfg.eiUserId);
  const reqB64 = b64encode(reqType.encode(reqMsg).finish());

  const ep = ENDPOINTS.find(e => e.key === "shell")!;
  const respB64 = await postDataB64(cfg, ep.path, reqB64, logger);
  return { rawB64: respB64, decoded: decodeMessage(root, respType, respB64, ep.authenticatedWrapper) };
}

export async function fetchCoopStatus(root: protobuf.Root, cfg: Config, contractId: string, coopCode: string, logger: Logger): Promise<FetchResult> {
  const reqType = root.lookupType("ei.ContractCoopStatusRequest");
  const respType = root.lookupType("ei.ContractCoopStatusResponse");
  const reqMsg = coopStatusRequest(root, cfg, cfg.eiUserId, contractId, coopCode);
  const reqB64 = b64encode(reqType.encode(reqMsg).finish());

  const ep = ENDPOINTS.find(e => e.key === "coop")!;
  const respB64 = await postDataB64(cfg, ep.path, reqB64, logger);
  return { rawB64: respB64, decoded: decodeMessage(root, respType, respB64, ep.authenticatedWrapper) };
}

export async function fetchQueryCoop(root: protobuf.Root, cfg: Config, contractId: string, coopCode: string, logger: Logger): Promise<FetchResult> {
  const reqType = root.lookupType("ei.QueryCoopRequest");
  const respType = root.lookupType("ei.QueryCoopResponse");
  const reqMsg = queryCoopRequest(root, cfg, cfg.eiUserId, contractId, coopCode);
  const reqB64 = b64encode(reqType.encode(reqMsg).finish());

  const ep = ENDPOINTS.find(e => e.key === "qcoop")!;
  const respB64 = await postDataB64(cfg, ep.path, reqB64, logger);
  return { rawB64: respB64, decoded: decodeMessage(root, respType, respB64, ep.authenticatedWrapper) };
}
