import { Writable } from "node:stream";
import pino from "pino";
import { REDACTED_PATHS } from "./logger";

describe("logger", () => {
  it("remove Authorization, cookies e tokens dos logs", () => {
    let output = "";
    const stream = new Writable({
      write(chunk, _encoding, callback) {
        output += chunk.toString();
        return callback();
      },
    });
    const testLogger = pino({ redact: { paths: REDACTED_PATHS, censor: "[REDACTED]" } }, stream);

    testLogger.info({
      req: { headers: { authorization: "Bearer segredo", cookie: "sessao=abc" } },
      token: "abc123",
    });

    expect(output).not.toContain("segredo");
    expect(output).not.toContain("sessao=abc");
    expect(output).not.toContain("abc123");
    expect(output).toContain("[REDACTED]");
  });
});
