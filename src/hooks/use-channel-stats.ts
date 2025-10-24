'use client';

// app/hooks/useChannelStats.ts
import { httpsCallable } from "firebase/functions";
import { useFunctions } from "@/firebase";
import { useState } from "react";

type ChannelStats = {
  channelId: string;
  title: string;
  customUrl?: string;
  subscribers: number;
  totalViews: number;
  videoCount: number;
  avgViewsLastN: number;
  avgLikesLastN: number;
  sampledN: number;
  lastComputedAt: number;
};


export function useChannelStats() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ChannelStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const functions = useFunctions();

  async function fetchStats(url: string, sampleN = 20) {
    setLoading(true); 
    setError(null);
    try {
      const callable = httpsCallable(functions, "getYoutubeChannelStats");
      const res = await callable({ url, sampleN });
      setData(res.data as ChannelStats);
    } catch (e: any) {
      if (e.code === 'internal') {
        setError("The 'getYoutubeChannelStats' function is not deployed or has an error. Please deploy it using the Firebase CLI and try again.");
      } else {
        setError(e?.message ?? "Failed to fetch stats");
      }
    } finally {
      setLoading(false);
    }
  }
  return { loading, data, error, fetchStats };
}
