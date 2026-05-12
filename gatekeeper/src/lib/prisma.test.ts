describe("PrismaClient Singleton", () => {
  it("module exports a prisma object", () => {
    // PrismaClient cannot run in jsdom, test module shape instead
    const prismaMod = require("./prisma");
    expect(prismaMod).toHaveProperty("prisma");
    expect(typeof prismaMod.prisma).toBe("object");
  });

  it("module stores the instance key on globalThis in dev", () => {
    process.env.NODE_ENV = "development";
    jest.resetModules();
    const prismaMod = require("./prisma");
    const g = globalThis as any;
    // After importing, the global should have a prisma property
    expect(g.prisma).toBe(prismaMod.prisma);
  });

  it("does not leak global in production", () => {
    const g = globalThis as any;
    delete g.prisma;
    process.env.NODE_ENV = "production";
    jest.resetModules();
    require("./prisma");
    const g2 = globalThis as any;
    expect(g2.prisma).toBeUndefined();
  });
});
