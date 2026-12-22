import { NextResponse } from "next/server";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://api2.vrikshastudios.com").replace(/\/+$/, "");

function isOvernightIST(now = new Date()): boolean {
  const istMinutes = ((now.getUTCHours() * 60 + now.getUTCMinutes()) + 330) % 1440;
  const istHour = Math.floor(istMinutes / 60);
  return istHour >= 23 || istHour < 5;
}

export async function GET() {
  const overnight = isOvernightIST();
  let awsReachable = false;

  if (!overnight) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(`${API_BASE}/public/settings`, {
        signal: ctrl.signal,
        cache: "no-store",
      });
      clearTimeout(timer);
      awsReachable = res.ok;
    } catch {
      awsReachable = false;
    }
  } else {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1500);
      const res = await fetch(`${API_BASE}/public/settings`, {
        signal: ctrl.signal,
        cache: "no-store",
      });
      clearTimeout(timer);
      awsReachable = res.ok;
    } catch {
      awsReachable = false;
    }
  }

  return NextResponse.json(
    {
      active_tier: awsReachable ? "blue-aws" : "green-vercel",
      aws_reachable: awsReachable,
      overnight_window_ist: overnight,
      schedule_ist: "23:00 – 05:00 IST",
      message: awsReachable
        ? "Connected to live AWS workshop server."
        : "Running on Vercel Green Mirror (AWS workshop server rests 11 PM – 5 AM IST).",
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
