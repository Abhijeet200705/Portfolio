"use client";

import { useEffect, useState } from "react";

type DifficultyCounts = {
  easy: number;
  medium: number;
  hard: number;
};

type LeetCodeStats = {
  username: string;
  ranking: number;
  solved: number;
  byDifficulty: DifficultyCounts;
};

function isStats(value: unknown): value is LeetCodeStats {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const stats = value as Record<string, unknown>;
  const difficulties = stats.byDifficulty;
  if (typeof difficulties !== "object" || difficulties === null) {
    return false;
  }

  const counts = difficulties as Record<string, unknown>;
  return (
    typeof stats.username === "string" &&
    typeof stats.ranking === "number" &&
    Number.isFinite(stats.ranking) &&
    typeof stats.solved === "number" &&
    Number.isFinite(stats.solved) &&
    typeof counts.easy === "number" &&
    typeof counts.medium === "number" &&
    typeof counts.hard === "number"
  );
}

export default function LeetCodeStats() {
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const response = await fetch("/api/leetcode", {
          signal: controller.signal,
        });
        const payload: unknown = await response.json();

        if (!response.ok || !isStats(payload)) {
          throw new Error("LeetCode stats are currently unavailable.");
        }

        setStats(payload);
        setStatus("ready");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setStatus("unavailable");
      }
    }

    void loadStats();
    return () => controller.abort();
  }, []);

  const difficultyRows = stats
    ? [
        { label: "Easy", count: stats.byDifficulty.easy, className: "easy" },
        {
          label: "Medium",
          count: stats.byDifficulty.medium,
          className: "medium",
        },
        { label: "Hard", count: stats.byDifficulty.hard, className: "hard" },
      ]
    : [];
  const maxCount = Math.max(...difficultyRows.map((row) => row.count), 1);

  return (
    <div className="leetcode-card">
      <div className="leetcode-card-main">
        <div className="leetcode-heading">
          <div>
            <p className="leetcode-kicker">LEETCODE / LIVE PROFILE</p>
            <h3>Small steps, one problem at a time.</h3>
          </div>
          <a
            className="text-link"
            href="https://leetcode.com/u/Abhijeet0507/"
            target="_blank"
            rel="noopener noreferrer"
          >
            View profile <span aria-hidden="true">↗</span>
          </a>
        </div>

        {status === "loading" && (
          <p className="stats-message" role="status">
            Loading public stats…
          </p>
        )}
        {status === "unavailable" && (
          <p className="stats-message" role="status">
            Live stats are temporarily unavailable. The profile link is still
            here if you&apos;d like to take a look.
          </p>
        )}
        {stats && (
          <>
            <div className="leetcode-summary">
              <div>
                <span className="leetcode-total">{stats.solved}</span>
                <span className="leetcode-caption">problems solved</span>
              </div>
              <div className="ranking-stat">
                <span className="leetcode-caption">Global ranking</span>
                <span>#{stats.ranking.toLocaleString("en-US")}</span>
              </div>
            </div>
            <div className="difficulty-chart" aria-label="Solved problems by difficulty">
              {difficultyRows.map((row) => (
                <div className="difficulty-row" key={row.label}>
                  <span className={`difficulty-label ${row.className}`}>
                    {row.label}
                  </span>
                  <div
                    className="difficulty-track"
                    role="img"
                    aria-label={`${row.count} ${row.label.toLowerCase()} problems solved`}
                  >
                    <span
                      className={`difficulty-fill ${row.className}`}
                      style={{ width: `${(row.count / maxCount) * 100}%` }}
                    />
                  </div>
                  <span className="difficulty-count">{row.count}</span>
                </div>
              ))}
            </div>
          </>
        )}
        <p className="stats-disclaimer">
          Fetched from LeetCode&apos;s public site query; this live display may
          change if that endpoint changes.
        </p>
      </div>
    </div>
  );
}
