import request from "supertest";
import app from "../app";

describe("cors", () => {
  it("allows the frontend origin with credentials and rejects others", async () => {
    const allowed = await request(app)
      .options("/auth/login")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST");

    expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(allowed.headers["access-control-allow-credentials"]).toBe("true");

    const blocked = await request(app)
      .options("/auth/login")
      .set("Origin", "https://evil.example")
      .set("Access-Control-Request-Method", "POST");

    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
  });
});