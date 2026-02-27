import type protobuf from "protobufjs";
import type { Config } from "../config.js";
import { enumToNumber } from "../proto/proto.js";

export function basicRequestInfo(root: protobuf.Root, cfg: Config, eiUserId: string) {
  const T = root.lookupType("ei.BasicRequestInfo");
  return T.fromObject({
    eiUserId,
    clientVersion: cfg.clientVersion,
    version: cfg.appVersion,
    build: cfg.appBuild,
    platform: cfg.platformString
  });
}

export function firstContactRequest(root: protobuf.Root, cfg: Config, eiUserId: string) {
  const T = root.lookupType("ei.EggIncFirstContactRequest");
  const platformNum = enumToNumber(root, "ei.Platform", cfg.platformEnum);

  return T.fromObject({
    rinfo: basicRequestInfo(root, cfg, ""), // common tooling pattern
    eiUserId, // REQUIRED by server ("index 4" in its error)
    deviceId: cfg.deviceId,
    clientVersion: cfg.clientVersion,
    platform: platformNum
  });
}

export function getPeriodicalsRequest(root: protobuf.Root, cfg: Config, eiUserId: string) {
  const T = root.lookupType("ei.GetPeriodicalsRequest");
  return T.fromObject({ rinfo: basicRequestInfo(root, cfg, eiUserId) });
}

export function coopStatusRequest(root: protobuf.Root, cfg: Config, eiUserId: string, contractId: string, coopCode: string) {
  const T = root.lookupType("ei.ContractCoopStatusRequest");
  return T.fromObject({
    rinfo: basicRequestInfo(root, cfg, eiUserId),
    contractIdentifier: contractId,
    coopIdentifier: coopCode,
    userId: eiUserId,
    clientVersion: cfg.clientVersion
  });
}

export function queryCoopRequest(root: protobuf.Root, cfg: Config, eiUserId: string, contractId: string, coopCode: string) {
  const T = root.lookupType("ei.QueryCoopRequest");
  return T.fromObject({
    rinfo: basicRequestInfo(root, cfg, eiUserId),
    contractIdentifier: contractId,
    coopIdentifier: coopCode
  });
}
