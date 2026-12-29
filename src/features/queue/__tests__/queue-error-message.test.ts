import { ArrHttpError } from "@/arr-client";
import {
  getQueueErrorMessage,
  RETRY_OFFLINE_MESSAGE,
} from "@/features/queue/queue-error-message";

describe("getQueueErrorMessage", () => {
  it("maps network errors to the LAN guidance string", () => {
    const error = new ArrHttpError("offline", 0, "network");
    expect(getQueueErrorMessage(error)).toBe(
      "Impossible de joindre le serveur — es-tu sur le Wi‑Fi maison ?",
    );
  });

  it("maps unauthorized errors to the access key string", () => {
    const error = new ArrHttpError("denied", 401, "unauthorized");
    expect(getQueueErrorMessage(error)).toBe("Clé d’accès invalide");
  });

  it("keeps the message of other http errors", () => {
    const error = new ArrHttpError("boom", 500, "server");
    expect(getQueueErrorMessage(error)).toBe("boom");
  });

  it("falls back to generic for empty http errors", () => {
    const error = new ArrHttpError("", 418, "unknown");
    expect(getQueueErrorMessage(error)).toBe("Une erreur est survenue.");
  });

  it("maps the Radarr configuration sentinel", () => {
    expect(getQueueErrorMessage(new Error("Radarr is not configured."))).toBe(
      "Radarr n’est pas configuré.",
    );
  });

  it("maps the Sonarr configuration sentinel", () => {
    expect(getQueueErrorMessage(new Error("Sonarr is not configured."))).toBe(
      "Sonarr n’est pas configuré.",
    );
  });

  it("maps the missing download id sentinel", () => {
    expect(getQueueErrorMessage(new Error("Download id is missing."))).toBe(
      "Identifiant de téléchargement manquant.",
    );
  });

  it("maps the offline retry sentinel to LAN guidance", () => {
    expect(getQueueErrorMessage(new Error(RETRY_OFFLINE_MESSAGE))).toBe(
      "Impossible de joindre le serveur — es-tu sur le Wi‑Fi maison ?",
    );
  });

  it("keeps plain error messages", () => {
    expect(getQueueErrorMessage(new Error("boom"))).toBe("boom");
  });

  it("falls back to generic for empty errors", () => {
    expect(getQueueErrorMessage(new Error(""))).toBe("Une erreur est survenue.");
  });

  it("falls back to generic for non-error values", () => {
    expect(getQueueErrorMessage("boom")).toBe("Une erreur est survenue.");
    expect(getQueueErrorMessage(undefined)).toBe("Une erreur est survenue.");
    expect(getQueueErrorMessage(null)).toBe("Une erreur est survenue.");
    expect(getQueueErrorMessage({ code: "ECONNRESET" })).toBe(
      "Une erreur est survenue.",
    );
  });
});