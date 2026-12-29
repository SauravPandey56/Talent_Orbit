import { describe, expect, it } from "vitest";
import { readTrack } from "../../components/applications/StageTrack.jsx";
import { fillWeeks } from "../../components/admin/WeeklyChart.jsx";
import { toForm, toFormErrors, toPayload } from "../../components/profile/profileForm.js";
import { toCsv } from "../csv.js";
import { salaryLabel } from "../format.js";
import { jobState } from "../jobState.js";

describe("application track", () => {
  it("marks where a closed application stopped", () => {
    const history = [{ status: "applied" }, { status: "interview" }, { status: "rejected" }];
    expect(readTrack("rejected", history)).toMatchObject({ current: 3, ended: true });
  });
  it("places an application without history at its current stage", () => {
    expect(readTrack("shortlisted")).toMatchObject({ current: 2, ended: false });
  });
});

describe("weekly chart", () => {
  it("fills the weeks the API leaves out, across a year boundary", () => {
    const weeks = fillWeeks([{ y: 2026, w: 1, count: 4 }, { y: 2025, w: 52, count: 2 }], new Date("2026-01-07T10:00:00Z"));
    expect(weeks.map((week) => week.count)).toEqual([0, 0, 0, 0, 0, 0, 2, 4, 0]);
  });
});

describe("profile form", () => {
  it("round-trips a candidate without losing entries", () => {
    const user = { role: "candidate", name: "Asha", skills: ["React", "SQL"], expectedSalary: 900000, experience: [{ title: "Engineer", company: "Acme", startDate: "2020-01-01T00:00:00.000Z" }] };
    const payload = toPayload(toForm(user), "candidate");
    expect(payload).toMatchObject({ name: "Asha", skills: ["React", "SQL"], expectedSalary: 900000 });
    expect(payload.experience[0]).toMatchObject({ title: "Engineer", startDate: "2020-01-01", endDate: "" });
    expect(payload.company).toBeUndefined();
  });
  it("maps server paths to the field that caused them", () => {
    expect(toFormErrors({ "company.website": "Invalid url", "skills.2": "Too long" })).toEqual({ companyWebsite: "Enter a full link, starting with https://", skills: "Too long" });
  });
});

describe("csv export", () => {
  it("quotes separators and disarms formulas but keeps numbers", () => {
    const columns = [{ key: "a", label: "Name" }, { key: "b", label: "Count" }];
    expect(toCsv(columns, [{ a: "=1+1", b: -2 }, { a: 'Say "hi", all', b: 3 }])).toBe('Name,Count\r\n\'=1+1,-2\r\n"Say ""hi"", all",3');
  });
});

describe("labels", () => {
  it("writes salaries in lakh and crore", () => {
    expect(salaryLabel({ salaryMin: 1800000, salaryMax: 2600000 })).toBe("₹18–26 lakh");
    expect(salaryLabel({})).toBe("Salary not listed");
  });
  it("reads one state from status, activity and expiry", () => {
    expect(jobState({ status: "published", isActive: true })).toBe("open");
    expect(jobState({ status: "published", isActive: false })).toBe("draft");
    expect(jobState({ status: "filled", isActive: false })).toBe("filled");
    expect(jobState({ status: "published", isActive: true, expiresAt: "2020-01-01" })).toBe("closed");
  });
});
