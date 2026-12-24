// ffmpeg / ffprobe / hyperframes cagirma yardimcilari. Sistemde ffmpeg yok: ffmpeg-static ve ffprobe-static kullanilir.
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { dirname, join, delimiter } from "node:path";
import { fileURLToPath } from "node:url";
import ffmpegPath from "ffmpeg-static";
import ffprobeStatic from "ffprobe-static";

export const VIDEO_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
export const FFMPEG = ffmpegPath;
export const FFPROBE = ffprobeStatic.path;
const HF_BIN = join(VIDEO_DIR, "node_modules", "hyperframes", "bin", "hyperframes.mjs");

function findChrome() {
  const c = [
    process.env.HYPERFRAMES_BROWSER_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
    "/usr/bin/google-chrome", "/usr/bin/chromium",
  ].filter(Boolean);
  return c.find((p) => existsSync(p));
}

export function toolEnv() {
  const env = { ...process.env };
  const pathKey = Object.keys(env).find((k) => k.toLowerCase() === "path") || "PATH";
  env[pathKey] = [dirname(FFMPEG), dirname(FFPROBE), env[pathKey]].join(delimiter);
  env.HYPERFRAMES_FFMPEG_PATH = FFMPEG;
  env.HYPERFRAMES_FFPROBE_PATH = FFPROBE;
  const chrome = findChrome();
  if (chrome) env.HYPERFRAMES_BROWSER_PATH = chrome;
  Object.assign(env, {
    HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1", HYPERFRAMES_NO_UPDATE_CHECK: "1",
    HYPERFRAMES_NO_AUTO_INSTALL: "1", HYPERFRAMES_NO_OPTIONAL_INSTALL: "1", HYPERFRAMES_SKIP_SKILLS: "1",
  });
  return env;
}

export function run(cmd, args, { quiet = false, cwd } = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", env: toolEnv(), cwd, maxBuffer: 1 << 28, stdio: quiet ? "pipe" : ["ignore", "inherit", "inherit"] });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    const tail = quiet ? `\n${(r.stderr || "").split("\n").slice(-25).join("\n")}` : "";
    throw new Error(`${cmd.split(/[\\/]/).pop()} ${args.slice(0, 3).join(" ")} ... hata kodu ${r.status}${tail}`);
  }
  return r;
}

export const ffmpeg = (args, o = { quiet: true }) => run(FFMPEG, ["-hide_banner", "-y", ...args], o);
export const hyperframes = (args, o = {}) => run(process.execPath, [HF_BIN, ...args], o);

export function probe(file) {
  const r = run(FFPROBE, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file], { quiet: true });
  const j = JSON.parse(r.stdout);
  const v = j.streams.find((s) => s.codec_type === "video"), a = j.streams.find((s) => s.codec_type === "audio");
  const [fn, fd] = (v?.r_frame_rate || "0/1").split("/").map(Number);
  return {
    duration: Number(j.format.duration), size: statSync(file).size,
    video: v && { codec: v.codec_name, w: v.width, h: v.height, fps: fn / fd, pix: v.pix_fmt },
    audio: a && { codec: a.codec_name, channels: a.channels, rate: Number(a.sample_rate) },
  };
}

// EBU R128: entegre ses duzeyi (LUFS) ve gercek tepe (dBTP)
export function loudness(file) {
  const r = run(FFMPEG, ["-hide_banner", "-nostats", "-i", file, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"], { quiet: true });
  const s = (r.stderr || "").split("Summary:").pop();
  const I = Number(/I:\s+(-?[\d.]+|-inf)\s+LUFS/.exec(s)?.[1]);
  const TP = Number(/Peak:\s+(-?[\d.]+|-inf)\s+dBFS/.exec(s)?.[1]);
  return { I, TP };
}

// loudnorm ilk gecis olcumu
export function loudnormMeasure(file, I = -14, TP = -1.5, LRA = 11) {
  const r = run(FFMPEG, ["-hide_banner", "-nostats", "-i", file, "-map", "0:a:0", "-af", `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, "-f", "null", "-"], { quiet: true });
  const m = /\{[\s\S]*?\}/.exec(r.stderr.slice(r.stderr.lastIndexOf("[Parsed_loudnorm")));
  return JSON.parse(m[0]);
}
