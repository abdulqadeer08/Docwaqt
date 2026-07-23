"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DoctorAnalyticsProps {
  data: { name: string; views: number; bookings: number }[];
}

export function DoctorAnalyticsChart({ data }: DoctorAnalyticsProps) {
  if (!data || data.length === 0) return <div className="h-[250px] bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center rounded-2xl text-white/50 text-sm font-medium">No sufficient data for the last 7 days</div>;

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34D399" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.15)" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.7)' }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.7)' }} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)' }}
            labelStyle={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}
            itemStyle={{ color: '#E2E8F0' }}
          />
          <Area type="monotone" dataKey="views" name="Profile Views" stroke="#34D399" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" activeDot={{ r: 6, fill: "#34D399", strokeWidth: 0 }} />
          <Area type="monotone" dataKey="bookings" name="Bookings" stroke="#A78BFA" strokeWidth={3} fillOpacity={1} fill="url(#colorBookings)" activeDot={{ r: 6, fill: "#A78BFA", strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface AdminAnalyticsProps {
  data: { time: string; activeUsers: number }[];
}

export function AdminAnalyticsChart({ data }: AdminAnalyticsProps) {
  if (!data || data.length === 0) return <div className="h-[250px] bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center rounded-2xl text-white/50 text-sm font-medium">No activity today</div>;

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#60A5FA" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.15)" />
          <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.7)' }} dy={10} minTickGap={30} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.7)' }} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)' }}
            labelStyle={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}
            itemStyle={{ color: '#E2E8F0' }}
          />
          <Area type="monotone" dataKey="activeUsers" name="Active Users" stroke="#60A5FA" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" activeDot={{ r: 6, fill: "#60A5FA", strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LivePulse() {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-full w-max">
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
      </span>
      <span className="text-xs font-bold text-blue-700 tracking-wide uppercase">System Healthy</span>
    </div>
  );
}
