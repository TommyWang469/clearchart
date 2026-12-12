// ClearChart: builds the request letter, the deadline dates and the reminder file.
// Pure functions, no page code: runs in the browser and in Node (see ../test.js).
// The letter is always in English: it goes to a U.S. clinic.

const ITEMS = {
  xrays: "All X-rays taken (bitewings, periapicals, panoramic, and any CBCT scans), at full resolution",
  baseline: "All earlier X-rays on file (including any baseline images), so changes over time can be compared",
  photos: "Any intraoral photographs",
  perio: "Periodontal charting (six-point pocket depths, bleeding on probing, recession, mobility), if it was done",
  notes: "The dentist's clinical notes and diagnosis",
  plan: "The written treatment plan, with tooth numbers, ADA CDT procedure codes, and fees",
  topo: "Full-color corneal topography maps (the baseline map and every follow-up)",
  axial: "All axial length measurements (biometry reports), past and current",
  kread: "Keratometry (K-readings), refraction, and visual acuity records",
  enotes: "The optometrist's clinical notes",
  lens: "The Ortho-K lens design parameters",
};
const ALL_RECORDS = "All records in the patient's designated record set, including images, charts, clinical notes, and treatment plans";
const KINDS = {
  dental: { title: "Dental", label: "dental" },
  orthok: { title: "Optometry and Ortho-K", label: "optometry and Orthokeratology (Ortho-K)" },
  other: { title: "Health", label: "health" },
};

function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00Z");       // UTC: no clock-change surprises
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function fmt(iso) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US",
    { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
}

function buildLetter(f) {
  const k = KINDS[f.kind] || KINDS.dental;
  const patient = f.patient || "[Patient's full name]";
  const dob = f.dob || "[MM/DD/YYYY]";
  const clinic = f.clinic || "[Clinic name]";
  const requester = f.requester || "[Your full name]";
  const span = f.from && f.to ? `from ${fmt(f.from)} through ${fmt(f.to)}`
    : f.from ? `from the visit on ${fmt(f.from)}` : f.to ? `through ${fmt(f.to)}` : "on file at your office";
  const opening = f.forChild
    ? `I am writing as the parent or legal guardian of ${patient} (date of birth ${dob}) to request an electronic copy of their ${k.label} records ${span}.`
    : `I am writing to request an electronic copy of my ${k.label} records ${span}.`;
  const picked = (f.items || []).filter(i => ITEMS[i]).map(i => ITEMS[i]);
  const list = (picked.length ? picked : [ALL_RECORDS]).map((t, i) => `${i + 1}. ${t}`).join("\n");
  const sign = [requester + (f.forChild ? `, parent or legal guardian of ${patient}` : ""), f.phone].filter(Boolean).join("\n");
  return {
    subject: `Request for ${k.title} Records – ${patient}, DOB ${dob}`,
    body: `Dear ${clinic} team,

${opening} I am making this request under the HIPAA Right of Access (45 CFR § 164.524) and California Health and Safety Code § 123110.

Please include:
${list}

Please email these files directly to me at this email address. A secure download link or patient portal is also fine. Under California Health and Safety Code § 123110(b), copies are to be sent within 15 days after the request is received.

Thank you very much for your help.

Sincerely,
${sign}
`,
  };
}

function ics(sentIso) {
  const ev = (iso, title, id) => ["BEGIN:VEVENT", `UID:${id}-${sentIso}@clearchart`,
    `DTSTAMP:${sentIso.replace(/-/g, "")}T000000Z`, `DTSTART;VALUE=DATE:${iso.replace(/-/g, "")}`,
    `SUMMARY:${title}`, "END:VEVENT"].join("\r\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ClearChart//EN",
    ev(addDays(sentIso, 10), "Records request: if nothing has arrived, send the day-10 reminder", "day10"),
    ev(addDays(sentIso, 15), "Records request: 15-day deadline (Cal. Health & Safety Code § 123110)", "day15"),
    "END:VCALENDAR"].join("\r\n") + "\r\n";
}

if (typeof module !== "undefined") module.exports = { ITEMS, ALL_RECORDS, KINDS, addDays, fmt, buildLetter, ics };
