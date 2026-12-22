"use strict";

const FIT_EPOCH_SECONDS = 631065600;
const SPORT_NAMES = { 0: "generic", 1: "running", 2: "cycling", 5: "swimming", 10: "walking", 11: "fitness_equipment", 15: "multisport" };

function readValue(view, offset, size, baseType, littleEndian) {
  const type = baseType & 0x1f;
  if ([0x00, 0x02, 0x0b, 0x0c].includes(type) && size === 1) return view.getUint8(offset);
  if (type === 0x01 && size === 1) return view.getInt8(offset);
  if (type === 0x83 && size === 2) return view.getInt16(offset, littleEndian);
  if ([0x84, 0x8e].includes(type) && size === 2) return view.getUint16(offset, littleEndian);
  if (type === 0x85 && size === 4) return view.getInt32(offset, littleEndian);
  if ([0x86, 0x8f].includes(type) && size === 4) return view.getUint32(offset, littleEndian);
  if (type === 0x88 && size === 4) return view.getFloat32(offset, littleEndian);
  if (type === 0x89 && size === 8) return view.getFloat64(offset, littleEndian);
  if (type === 0x90 && size === 8) return Number(view.getBigUint64(offset, littleEndian));
  return null;
}

function parseFit(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.length < 14) throw new Error("FIT file is too small.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const headerSize = bytes[0];
  if (![12, 14].includes(headerSize) || bytes[8] !== 46 || bytes[9] !== 70 || bytes[10] !== 73 || bytes[11] !== 84) {
    throw new Error("This file does not have a valid FIT header.");
  }
  const dataSize = view.getUint32(4, true);
  const dataEnd = headerSize + dataSize;
  if (!dataSize || dataEnd > bytes.length) throw new Error("FIT data section is incomplete.");

  const definitions = new Map();
  const records = [];
  let session = null;
  let previousTimestamp = null;
  let offset = headerSize;

  while (offset < dataEnd) {
    const header = bytes[offset++];
    const compressed = (header & 0x80) !== 0;
    const definitionMessage = !compressed && (header & 0x40) !== 0;
    const local = compressed ? ((header >> 5) & 3) : (header & 0x0f);

    if (definitionMessage) {
      const developer = (header & 0x20) !== 0;
      offset++;
      const little = bytes[offset++] === 0;
      const global = view.getUint16(offset, little); offset += 2;
      const count = bytes[offset++];
      const fields = [];
      for (let i = 0; i < count; i++) {
        fields.push({ number: bytes[offset], size: bytes[offset + 1], type: bytes[offset + 2] });
        offset += 3;
      }
      if (developer) { const n = bytes[offset++]; offset += n * 3; }
      if (offset > dataEnd) throw new Error("FIT definition message is truncated.");
      definitions.set(local, { global, little, fields });
      continue;
    }

    const def = definitions.get(local);
    if (!def) throw new Error("FIT data message has no definition.");
    const values = {};
    for (const field of def.fields) {
      if (offset + field.size > dataEnd) throw new Error("FIT data message is truncated.");
      const value = readValue(view, offset, field.size, field.type, def.little);
      if (field.number === 253) values.timestamp = value;
      if (def.global === 20 && [3, 4, 5, 6, 7].includes(field.number)) values[field.number] = value;
      if (def.global === 18 && [2, 5, 7, 8, 9, 14, 16, 17].includes(field.number)) values[field.number] = value;
      offset += field.size;
    }
    if (compressed && previousTimestamp !== null) {
      const part = header & 0x1f;
      let stamp = (previousTimestamp & ~0x1f) + part;
      if (part < (previousTimestamp & 0x1f)) stamp += 0x20;
      values.timestamp = stamp;
    }
    if (Number.isFinite(values.timestamp)) previousTimestamp = values.timestamp;
    if (def.global === 20) records.push(values);
    if (def.global === 18) session = values;
  }

  if (!records.length && !session) throw new Error("No activity records or session summary were found in this FIT file.");
  const valid = key => records.map(r => r[key]).filter(v => Number.isFinite(v) && v !== null && ![0xff, 0xffff, 0xffffffff].includes(v));
  const avg = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  const hrs = valid(3), cadences = valid(4);
  const field = n => session && Number.isFinite(session[n]) && ![0xff, 0xffff, 0xffffffff].includes(session[n]) ? session[n] : null;
  const start = field(2), sport = field(5), timer = field(8), elapsed = field(7);
  const distance = field(9), speed = field(14), sessionAvgHr = field(16), sessionMaxHr = field(17);

  return {
    format: "FIT",
    recordCount: records.length,
    sport: SPORT_NAMES[sport] || (sport === null ? "unknown" : "other"),
    startTime: start === null ? null : new Date((FIT_EPOCH_SECONDS + start) * 1000).toISOString(),
    durationSeconds: timer !== null ? timer / 1000 : (elapsed !== null ? elapsed / 1000 : null),
    distanceMeters: distance === null ? null : distance / 100,
    averageSpeedMps: speed === null ? null : speed / 1000,
    averageHeartRate: sessionAvgHr === null ? avg(hrs) : sessionAvgHr,
    maxHeartRate: sessionMaxHr === null ? (hrs.length ? Math.max(...hrs) : null) : sessionMaxHr,
    averageCadence: avg(cadences),
    dataQuality: records.length ? "record_samples" : "session_summary"
  };
}

const SCIFitImport = { parseFit };
if (typeof module !== "undefined" && module.exports) module.exports = SCIFitImport;
if (typeof globalThis !== "undefined") globalThis.SCIFitImport = SCIFitImport;
