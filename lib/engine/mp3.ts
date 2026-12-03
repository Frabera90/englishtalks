// Joining MP3 files: each ElevenLabs file starts with an ID3 tag and a "Xing/Info" frame that
// states that file's own length. Left in a joined episode, the first one tells iPhones the whole
// episode lasts a couple of seconds (time and captions stop there). We drop them from every part.

const BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]; // MPEG-1 Layer III, kbps
const RATES = [44100, 48000, 32000];

function skipId3(buf: Buffer, at: number) {
  if (buf.length >= at + 10 && buf.toString("latin1", at, at + 3) === "ID3") {
    const size = ((buf[at + 6] & 0x7f) << 21) | ((buf[at + 7] & 0x7f) << 14) | ((buf[at + 8] & 0x7f) << 7) | (buf[at + 9] & 0x7f);
    return at + 10 + size + (buf[at + 5] & 0x10 ? 10 : 0);
  }
  return at;
}

/** Length in bytes of the MPEG-1 Layer III frame starting at `at`, or 0 if there is none. */
function frameLength(buf: Buffer, at: number) {
  if (at + 4 > buf.length || buf[at] !== 0xff || (buf[at + 1] & 0xfe) !== 0xfa) return 0;
  const bitrate = BITRATES[buf[at + 2] >> 4];
  const rate = RATES[(buf[at + 2] >> 2) & 3];
  if (!bitrate || !rate) return 0;
  return Math.floor((144000 * bitrate) / rate) + ((buf[at + 2] >> 1) & 1);
}

/** The MP3 without ID3 tags and without its Xing/Info/VBRI header frame: plain audio frames only. */
export function audioFrames(buf: Buffer): Buffer {
  let at = skipId3(buf, 0);
  // find the first frame sync
  while (at < buf.length - 4 && !frameLength(buf, at)) at++;
  const len = frameLength(buf, at);
  if (len) {
    const head = buf.toString("latin1", at, Math.min(buf.length, at + len));
    if (/Xing|Info|VBRI/.test(head.slice(4, 60))) at += len;
  }
  let end = buf.length;
  if (end - 128 >= at && buf.toString("latin1", end - 128, end - 125) === "TAG") end -= 128; // ID3v1 at the end
  return buf.subarray(at, end);
}

/** Joins MP3 parts into one clean stream that every browser times correctly. */
export function joinMp3(parts: Buffer[]) {
  return Buffer.concat(parts.map(audioFrames));
}

/** Removes every Xing/Info header frame and ID3 tag found where a part of a joined MP3 begins. */
export function cleanJoined(buf: Buffer) {
  const marks: number[] = [];
  for (let i = 1; i < buf.length - 64; i++) {
    if (isId3At(buf, i) || isInfoFrameAt(buf, i)) {
      if (!marks.length || i - marks[marks.length - 1] > 1200) marks.push(i);
    }
  }
  const out: Buffer[] = [];
  let start = 0;
  for (const m of [...marks, buf.length]) { out.push(audioFrames(buf.subarray(start, m))); start = m; }
  return Buffer.concat(out);
}

/** A real ID3v2.3/2.4 tag: small, well-formed, and followed by an MP3 frame. */
function isId3At(b: Buffer, i: number) {
  if (b[i] !== 0x49 || b[i + 1] !== 0x44 || b[i + 2] !== 0x33) return false;
  if ((b[i + 3] !== 3 && b[i + 3] !== 4) || b[i + 4] !== 0) return false;
  if (b[i + 6] > 0x7f || b[i + 7] > 0x7f || b[i + 8] > 0x7f || b[i + 9] > 0x7f) return false;
  const size = (b[i + 6] << 21) | (b[i + 7] << 14) | (b[i + 8] << 7) | b[i + 9];
  const next = i + 10 + size;
  return size < 8192 && next + 1 < b.length && b[next] === 0xff && (b[next + 1] & 0xfe) === 0xfa;
}

/** An MPEG-1 Layer III frame carrying "Xing" or "Info" exactly where those headers live. */
function isInfoFrameAt(b: Buffer, i: number) {
  if (b[i] !== 0xff || (b[i + 1] & 0xfe) !== 0xfa) return false;
  const mono = (b[i + 3] >> 6) === 3;
  const at = i + (mono ? 21 : 36);
  const tag = b.toString("latin1", at, at + 4);
  return tag === "Xing" || tag === "Info";
}
