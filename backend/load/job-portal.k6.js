import http from "k6/http";
import { check, sleep } from "k6";
import { Counter } from "k6/metrics";
import { SharedArray } from "k6/data";

const tokens = new SharedArray("isolated test-user tokens", () => JSON.parse(open(__ENV.TOKEN_FILE)));
const non200Responses = new Counter("non_200_responses");
const maxVUs = Math.max(1, Number(__ENV.MAX_VUS) || 10000);
const rampStages = [...new Set([100, 500, 1000, 2500, 5000, maxVUs].map((target) => Math.min(target, maxVUs)))]
  .map((target) => ({ duration: "10s", target }));

export const options = {
  scenarios: {
    portal_browse: {
      executor: "ramping-vus",
      startVUs: Math.min(100, maxVUs),
      stages: [...rampStages, { duration: "20s", target: maxVUs }, { duration: "10s", target: 0 }],
      gracefulRampDown: "5s",
      gracefulStop: "10s",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.05"],
    "http_req_duration{endpoint:job_list}": ["p(95)<2000"],
    "http_req_duration{endpoint:recommended}": ["p(95)<2000"],
  },
  discardResponseBodies: true,
};

export default function () {
  const userToken = tokens[(__VU - 1) % tokens.length];
  const headers = { Authorization: `Bearer ${userToken}` };

  const jobs = http.get(`${__ENV.BASE_URL}/api/jobs?limit=10&page=1`, { tags: { endpoint: "job_list" } });
  if (jobs.status !== 200) non200Responses.add(1, { endpoint: "job_list", status: String(jobs.status) });
  check(jobs, { "job list responds 200": (response) => response.status === 200 });

  const recommendations = http.get(`${__ENV.BASE_URL}/api/v1/jobs/recommended`, {
    headers,
    tags: { endpoint: "recommended" },
  });
  if (recommendations.status !== 200) non200Responses.add(1, { endpoint: "recommended", status: String(recommendations.status) });
  check(recommendations, { "recommendations respond 200": (response) => response.status === 200 });

  sleep(10);
}
