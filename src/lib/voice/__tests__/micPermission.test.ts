import { describe, expect, it } from "vitest";
import { audioRecordingUploadFilename } from "@/lib/voice/micPermission";

describe("audioRecordingUploadFilename", () => {
  it("usa extensão conforme o MIME do blob", () => {
    expect(audioRecordingUploadFilename("audio/webm;codecs=opus")).toBe("recording.webm");
    expect(audioRecordingUploadFilename("audio/mp4")).toBe("recording.m4a");
    expect(audioRecordingUploadFilename("audio/aac")).toBe("recording.aac");
  });
});