import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { isAdult } from "../src/admission.ts";

test("18 anos completos, calendário e datas impossíveis", () => {
  const today = new Date(2026, 11, 14);
  assert.equal(isAdult("14/12/2008", today), true);
  for (const input of [
    "15/12/2008",
    "29/02/2007",
    "31/11/1999",
    "00/00/2000",
    "01/01/0001",
    "",
    "14/12/2027",
  ]) {
    assert.equal(isAdult(input, today), false, input);
  }
  assert.equal(isAdult("29/02/2008", new Date(2026, 1, 28)), false);
  assert.equal(isAdult("29/02/2008", new Date(2026, 2, 1)), true);
});

test("Expo restringe o seletor à foto escolhida e desativa backup Android", () => {
  const result = JSON.parse(
    execFileSync(
      process.execPath,
      ["node_modules/expo/bin/cli", "config", "--type", "introspect", "--json"],
      {
        encoding: "utf8",
        maxBuffer: 8e6,
        env: { ...process.env, EXPO_NO_TELEMETRY: "1", EXPO_OFFLINE: "1" },
      },
    ),
  )._internal.modResults;
  const manifest = result.android.manifest.manifest;
  const plist = result.ios.infoPlist;
  assert.ok(plist.NSPhotoLibraryUsageDescription);
  assert.ok(
    !plist.NSCameraUsageDescription && !plist.NSMicrophoneUsageDescription,
  );
  assert.equal(
    String(manifest.application[0].$["android:allowBackup"]),
    "false",
  );
  for (const perm of [
    "CAMERA",
    "RECORD_AUDIO",
    "READ_EXTERNAL_STORAGE",
    "WRITE_EXTERNAL_STORAGE",
    "READ_MEDIA_IMAGES",
    "READ_MEDIA_VIDEO",
  ]) {
    const entries = manifest["uses-permission"].filter(
      (x) => x.$["android:name"] === "android.permission." + perm,
    );
    assert.ok(
      entries.length && entries.every((x) => x.$["tools:node"] === "remove"),
      perm,
    );
  }
});
