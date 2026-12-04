import { describe, expect, it } from "vitest";
import { attachmentContentDispositionHeader } from "@/lib/visits/attachmentContentDisposition";

describe("attachmentContentDispositionHeader", () => {
  it("usa inline para jpeg e pdf", () => {
    expect(attachmentContentDispositionHeader("image/jpeg", "foto.jpg")).toMatch(/^inline;/);
    expect(attachmentContentDispositionHeader("application/pdf", "doc.pdf")).toMatch(/^inline;/);
  });

  it("usa attachment para html e svg", () => {
    expect(attachmentContentDispositionHeader("text/html", "x.html")).toMatch(/^attachment;/);
    expect(attachmentContentDispositionHeader("image/svg+xml", "x.svg")).toMatch(/^attachment;/);
  });
});