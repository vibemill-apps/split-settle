"use client";

import { useState } from "react";
import { Settlement, Member } from "@/lib/types";
import { generateSummaryText, generateTweetText } from "@/lib/utils";

interface Props {
  settlement: Settlement[];
  members: Member[];
  onLoadSample: () => void;
  onClear: () => void;
}

export default function SettlementSummary({
  settlement,
  members,
  onLoadSample,
  onClear,
}: Props) {
  const [copied, setCopied] = useState(false);

  const memberName = (id: string) =>
    members.find((m) => m.id === id)?.name ?? "Unknown";

  const summaryText = generateSummaryText(settlement, members);
  const tweetText = generateTweetText(settlement, members);
  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    tweetText
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Settlement</h2>
        <div className="flex gap-2">
          <button
            onClick={onLoadSample}
            className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
          >
            Load Sample
          </button>
          <button
            onClick={onClear}
            className="px-3 py-1 text-xs bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition"
          >
            Clear All
          </button>
        </div>
      </div>

      {settlement.length === 0 ? (
        <p className="text-green-600 dark:text-green-400 text-sm">
          Everyone is settled up! 🎉
        </p>
      ) : (
        <>
          <ul className="space-y-2 mb-4">
            {settlement.map((s, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between py-1 border-b border-gray-100 dark:border-gray-700 last:border-0"
              >
                <span>
                  <span className="font-medium">{memberName(s.from)}</span>
                  <span className="text-gray-400 mx-1">owes</span>
                  <span className="font-medium">{memberName(s.to)}</span>
                </span>
                <span className="text-blue-600 dark:text-blue-400 font-semibold">
                  ${s.amount.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition text-sm"
            >
              {copied ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 text-green-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  Copy
                </>
              )}
            </button>
            <a
              href={tweetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition text-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Tweet
            </a>
          </div>
        </>
      )}
    </div>
  );
}
