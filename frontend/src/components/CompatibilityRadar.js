import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

export default function CompatibilityRadar({ myForces, theirForces }) {
  if (!myForces || !theirForces) return null;

  const data = PLANETS.map(p => ({
    planet: p.slice(0, 3),
    you: Math.round(myForces[p] || 0),
    them: Math.round(theirForces[p] || 0)
  }));

  return (
    <div className="h-64" data-testid="compatibility-radar">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="#EAE5DD" />
          <PolarAngleAxis dataKey="planet" tick={{ fontSize: 10, fill: '#5C5852', fontFamily: 'Manrope' }} />
          <Radar dataKey="you" stroke="#C9C3F5" fill="#C9C3F5" fillOpacity={0.2} strokeWidth={1.5} name="You" />
          <Radar dataKey="them" stroke="#F4B6B6" fill="#F4B6B6" fillOpacity={0.2} strokeWidth={1.5} name="Them" />
          <Legend
            wrapperStyle={{ fontSize: '11px', fontFamily: 'Manrope' }}
          />
          <Tooltip
            contentStyle={{
              background: '#FAF8F4',
              border: '1px solid #EAE5DD',
              borderRadius: '8px',
              fontSize: '11px',
              fontFamily: 'Manrope'
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
