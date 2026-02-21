import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { Clock, AlertTriangle, CheckCircle } from 'lucide-react';

const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

const TIME_ACCURACY_BADGE = {
  exact: { label: 'Exact Time', color: '#BFD8C1', icon: CheckCircle },
  estimated: { label: 'Estimated Time', color: '#F6E6A8', icon: Clock },
  unknown: { label: 'Unknown Time', color: '#F4B6B6', icon: AlertTriangle },
};

export default function PersonCard({ profile, user }) {
  if (!profile?.forces || !profile?.pillars) return null;

  const forces = profile.forces;
  const pillars = profile.pillars;
  const chartMeta = profile.chart_meta;
  const timeAccuracy = profile.time_accuracy || 'exact';
  const badge = TIME_ACCURACY_BADGE[timeAccuracy];

  const SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  const radarData = PLANETS.map(p => ({
    planet: p.slice(0, 3),
    force: Math.round(forces[p] || 0)
  }));

  const pillarData = [
    { name: 'Intimacy', value: Math.round(pillars.intimacy_index || 0), color: '#F4B6B6' },
    { name: 'Friendship', value: Math.round(pillars.friendship_index || 0), color: '#B7D3F2' },
    { name: 'Collaboration', value: Math.round(pillars.collaboration_index || 0), color: '#BFD8C1' },
  ];

  return (
    <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-6 md:p-8 prism-shadow" data-testid="person-card">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left: Identity */}
        <div className="md:w-1/3">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#EAE5DD]">
              {user?.picture ? (
                <img src={user.picture} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#F4EFE7] flex items-center justify-center text-xl text-[#8C8882]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {user?.display_name?.charAt(0) || user?.name?.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-normal text-[#2D2A26]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {user?.display_name || user?.name}
              </h2>
              <div className="flex items-center gap-2 text-sm text-[#5C5852]">
                {chartMeta && (
                  <>
                    <span>{SIGN_NAMES[chartMeta.sun_sign]} Sun</span>
                    <span className="text-[#EAE5DD]">|</span>
                    <span>{SIGN_NAMES[chartMeta.moon_sign]} Moon</span>
                  </>
                )}
              </div>
              {/* Time Accuracy Badge */}
              {badge && (
                <div className="flex items-center gap-1.5 mt-1.5" data-testid="time-accuracy-badge">
                  <badge.icon className="w-3 h-3" style={{ color: badge.color }} strokeWidth={2} />
                  <span className="text-xs font-medium" style={{ color: badge.color === '#BFD8C1' ? '#5C5852' : '#2D2A26' }}>
                    {badge.label}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Pillar indices */}
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-wider text-[#8C8882] font-medium">Behavioral Pillars</p>
            {pillarData.map(p => (
              <div key={p.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-[#2D2A26]">{p.name}</span>
                  <span className="text-[#5C5852] font-medium">{p.value}</span>
                </div>
                <div className="h-2 bg-[#EAE5DD] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${p.value}%`, backgroundColor: p.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Radar */}
        <div className="md:w-2/3">
          <p className="text-xs uppercase tracking-wider text-[#8C8882] font-medium mb-3">Planetary Force Distribution</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="#EAE5DD" />
                <PolarAngleAxis
                  dataKey="planet"
                  tick={{ fontSize: 11, fill: '#5C5852', fontFamily: 'Manrope' }}
                />
                <Radar
                  dataKey="force"
                  stroke="#C9C3F5"
                  fill="#C9C3F5"
                  fillOpacity={0.25}
                  strokeWidth={1.5}
                />
                <Tooltip
                  contentStyle={{
                    background: '#FAF8F4',
                    border: '1px solid #EAE5DD',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontFamily: 'Manrope'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Force values grid */}
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mt-4">
            {PLANETS.map((p, i) => {
              const colors = ['#F4B6B6', '#F6C8A8', '#F6E6A8', '#BFD8C1', '#B7D3F2', '#C9C3F5', '#E2B6D5', '#F4B6B6', '#F6C8A8'];
              return (
                <div key={p} className="text-center px-2 py-2 rounded-lg border border-[#EAE5DD] bg-[#F6F3ED]">
                  <div className="w-2 h-2 rounded-full mx-auto mb-1" style={{ backgroundColor: colors[i] }} />
                  <div className="text-xs text-[#8C8882]">{p}</div>
                  <div className="text-sm font-medium text-[#2D2A26]">{Math.round(forces[p] || 0)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
