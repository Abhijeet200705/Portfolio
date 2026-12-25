import { cacheLife } from "next/cache";

const USERNAME = "Abhijeet0507";
const query = `
  query userPublicProfile {
    matchedUser(username: "${USERNAME}") {
      username
      profile {
        ranking
      }
      submitStats {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

async function getLeetCodeStats() {
  "use cache";
  cacheLife("hours");

  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com/",
      "User-Agent": "Mozilla/5.0",
    },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`LeetCode stats request failed with status ${response.status}.`);
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new Error("LeetCode stats response had an unexpected shape.");
  }

  const user = payload.data.matchedUser;
  if (!isRecord(user) || !isRecord(user.profile) || !isRecord(user.submitStats)) {
    throw new Error("LeetCode profile was missing public stats.");
  }

  const ranking = user.profile.ranking;
  const submissionRows = user.submitStats.acSubmissionNum;
  if (!isCount(ranking) || !Array.isArray(submissionRows)) {
    throw new Error("LeetCode profile stats had invalid values.");
  }

  const counts: Record<string, number> = {};
  for (const row of submissionRows) {
    if (!isRecord(row) || typeof row.difficulty !== "string" || !isCount(row.count)) {
      throw new Error("LeetCode difficulty stats had invalid values.");
    }
    counts[row.difficulty] = row.count;
  }

  if (
    !isCount(counts.All) ||
    !isCount(counts.Easy) ||
    !isCount(counts.Medium) ||
    !isCount(counts.Hard)
  ) {
    throw new Error("LeetCode profile did not include all difficulty totals.");
  }

  return {
    username: USERNAME,
    ranking,
    solved: counts.All,
    byDifficulty: {
      easy: counts.Easy,
      medium: counts.Medium,
      hard: counts.Hard,
    },
  };
}

export async function GET() {
  try {
    return Response.json(await getLeetCodeStats());
  } catch (error) {
    console.error("Unable to load public LeetCode stats.", error);
    return Response.json(
      { error: "LeetCode stats are temporarily unavailable." },
      { status: 502 },
    );
  }
}
