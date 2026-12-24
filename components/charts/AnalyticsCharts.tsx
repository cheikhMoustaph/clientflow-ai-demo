'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function VolumeTrendChart({
  data,
  volumeLabel,
  resolvedLabel,
}: {
  data: { month: string; volume: number; resolved: number }[];
  volumeLabel: string;
  resolvedLabel: string;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="cf-vol" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#155DFB" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#155DFB" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="cf-res" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B1220',
              borderColor: '#1E293B',
              borderRadius: '10px',
              color: '#F8FAFC',
              fontSize: '12px',
            }}
          />
          <Area type="monotone" dataKey="volume" name={volumeLabel} stroke="#155DFB" strokeWidth={2.5} fill="url(#cf-vol)" />
          <Area type="monotone" dataKey="resolved" name={resolvedLabel} stroke="#10B981" strokeWidth={2.2} fill="url(#cf-res)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HorizontalCountBar({
  data,
  color = '#155DFB',
}: {
  data: { name: string; count: number }[];
  color?: string;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 18, left: 6, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148,163,184,0.22)" />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <YAxis
            dataKey="name"
            type="category"
            width={118}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B1220',
              borderColor: '#1E293B',
              borderRadius: '10px',
              color: '#F8FAFC',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="count" fill={color} radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SentimentPieChart({
  data,
}: {
  data: { name: string; count: number; color: string }[];
}) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B1220',
              borderColor: '#1E293B',
              borderRadius: '10px',
              color: '#F8FAFC',
              fontSize: '12px',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SlaCsatLineChart({
  data,
  slaLabel,
  csatLabel,
}: {
  data: { month: string; sla: number; csat: number }[];
  slaLabel: string;
  csatLabel: string;
}) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" domain={[50, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="right" orientation="right" domain={[1, 5]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0B1220',
              borderColor: '#1E293B',
              borderRadius: '10px',
              color: '#F8FAFC',
              fontSize: '12px',
            }}
          />
          <Line yAxisId="left" type="monotone" dataKey="sla" name={slaLabel} stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 3.5 }} />
          <Line yAxisId="right" type="monotone" dataKey="csat" name={csatLabel} stroke="#10B981" strokeWidth={2.5} dot={{ r: 3.5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
