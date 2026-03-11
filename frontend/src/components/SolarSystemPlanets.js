import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';

// Planet SVG Components
const PlanetSVG = ({ planet, size, isHero, isHovered, score }) => {
  const { dark } = useTheme();
  
  const planetStyles = {
    Sun: {
      gradient: ['#FFD700', '#FF8C00', '#FF4500'],
      glow: '#FFD700',
      features: 'corona',
      rings: false
    },
    Moon: {
      gradient: ['#F5F5F5', '#C0C0C0', '#808080'],
      glow: '#E8E8E8',
      features: 'craters',
      rings: false
    },
    Mars: {
      gradient: ['#FF6B6B', '#CD5C5C', '#8B0000'],
      glow: '#FF4444',
      features: 'dusty',
      rings: false
    },
    Mercury: {
      gradient: ['#A0A0A0', '#808080', '#606060'],
      glow: '#909090',
      features: 'lines',
      rings: false
    },
    Jupiter: {
      gradient: ['#D4A574', '#C4956A', '#A67B5B'],
      glow: '#C4A35A',
      features: 'bands',
      rings: false
    },
    Venus: {
      gradient: ['#FFE4B5', '#DEB887', '#CD853F'],
      glow: '#F5DEB3',
      features: 'smooth',
      rings: false
    },
    Saturn: {
      gradient: ['#F4A460', '#D2691E', '#8B4513'],
      glow: '#DEB887',
      features: 'rings',
      rings: true
    },
    Rahu: {
      gradient: ['#4A0080', '#2D0050', '#1A0030'],
      glow: '#6A00A0',
      features: 'glitch',
      rings: false
    },
    Ketu: {
      gradient: ['#2F4F4F', '#1C3334', '#0F2020'],
      glow: '#3F6363',
      features: 'void',
      rings: false
    }
  };

  const style = planetStyles[planet] || planetStyles.Sun;
  const glowIntensity = isHero ? 0.6 : isHovered ? 0.4 : 0.2;
  const pulseAnimation = isHero ? 'pulse-hero' : '';

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100"
      className={`transition-all duration-500 ${pulseAnimation}`}
      style={{
        filter: `drop-shadow(0 0 ${size * 0.15}px ${style.glow}${Math.floor(glowIntensity * 255).toString(16).padStart(2, '0')})`
      }}
    >
      <defs>
        {/* Planet gradient */}
        <radialGradient id={`grad-${planet}`} cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor={style.gradient[0]} />
          <stop offset="50%" stopColor={style.gradient[1]} />
          <stop offset="100%" stopColor={style.gradient[2]} />
        </radialGradient>
        
        {/* Atmosphere glow */}
        <filter id={`glow-${planet}`}>
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Saturn's rings (behind planet) */}
      {style.rings && (
        <ellipse 
          cx="50" cy="50" 
          rx="65" ry="20" 
          fill="none" 
          stroke={style.gradient[1]} 
          strokeWidth="3"
          opacity="0.6"
          transform="rotate(-20 50 50)"
        />
      )}
      
      {/* Main planet body */}
      <circle 
        cx="50" cy="50" 
        r="40" 
        fill={`url(#grad-${planet})`}
        filter={isHero || isHovered ? `url(#glow-${planet})` : ''}
      />
      
      {/* Planet-specific surface features */}
      {style.features === 'corona' && (
        <>
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="10"
              x2="50"
              y2="5"
              stroke={style.glow}
              strokeWidth="2"
              transform={`rotate(${i * 30} 50 50)`}
              opacity="0.7"
            />
          ))}
        </>
      )}
      
      {style.features === 'craters' && (
        <>
          <circle cx="35" cy="40" r="8" fill="#A0A0A0" opacity="0.4" />
          <circle cx="60" cy="55" r="6" fill="#909090" opacity="0.3" />
          <circle cx="45" cy="65" r="5" fill="#A0A0A0" opacity="0.35" />
        </>
      )}
      
      {style.features === 'bands' && (
        <>
          <ellipse cx="50" cy="35" rx="35" ry="8" fill="#B8956A" opacity="0.5" />
          <ellipse cx="50" cy="50" rx="38" ry="10" fill="#A6855A" opacity="0.4" />
          <ellipse cx="50" cy="65" rx="35" ry="8" fill="#C4A56A" opacity="0.5" />
        </>
      )}
      
      {style.features === 'glitch' && (
        <>
          <circle cx="50" cy="50" r="42" fill="none" stroke={style.glow} strokeWidth="1" opacity="0.3" />
          <circle cx="50" cy="50" r="45" fill="none" stroke={style.glow} strokeWidth="0.5" opacity="0.2" />
        </>
      )}
      
      {style.features === 'void' && (
        <circle cx="50" cy="50" r="25" fill="#1A0030" opacity="0.6" />
      )}
      
      {/* Score indicator for hero */}
      {isHero && score && (
        <text 
          x="50" y="95" 
          textAnchor="middle" 
          fill={style.glow}
          fontSize="12"
          fontWeight="bold"
        >
          {Math.round(score)}%
        </text>
      )}
    </svg>
  );
};

// Main Solar System Component
export default function SolarSystemPlanets({ planets, onPlanetClick }) {
  const { dark } = useTheme();
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [focusedPlanet, setFocusedPlanet] = useState(null);
  const [showOuterOrbit, setShowOuterOrbit] = useState(false);
  const [orbitRotation, setOrbitRotation] = useState(0);
  
  // Slow orbit animation
  useEffect(() => {
    const interval = setInterval(() => {
      setOrbitRotation(prev => (prev + 0.05) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);
  
  if (!planets || planets.length === 0) return null;
  
  // Sort by score descending
  const sortedPlanets = [...planets].sort((a, b) => b.score - a.score);
  
  const hero = sortedPlanets[0];
  const primary = sortedPlanets.slice(1, 4);
  const secondary = sortedPlanets.slice(4);
  
  const archetypes = {
    Sun: 'The Leader', Moon: 'The Nurturer', Mars: 'The Warrior',
    Mercury: 'The Messenger', Jupiter: 'The Sage', Venus: 'The Lover',
    Saturn: 'The Architect', Rahu: 'The Disruptor', Ketu: 'The Mystic'
  };
  
  // Detailed characteristics for each planet
  const planetCharacteristics = {
    Sun: {
      element: 'Fire',
      modality: 'Fixed',
      governs: 'Identity, ego, vitality, self-expression',
      strength: 'Leadership, confidence, creativity, willpower',
      challenges: 'Pride, ego-centrism, dominance, stubbornness',
      description: 'Your core identity and life force. How you shine and express your authentic self.'
    },
    Moon: {
      element: 'Water',
      modality: 'Cardinal',
      governs: 'Emotions, instincts, nurturing, subconscious',
      strength: 'Empathy, intuition, care, adaptability',
      challenges: 'Moodiness, over-sensitivity, clinging, irrationality',
      description: 'Your emotional landscape and inner world. How you feel, nurture, and find comfort.'
    },
    Mars: {
      element: 'Fire',
      modality: 'Cardinal',
      governs: 'Drive, action, aggression, desire',
      strength: 'Courage, initiative, passion, determination',
      challenges: 'Impulsiveness, anger, conflict, recklessness',
      description: 'Your drive and how you pursue what you want. Your fighting style and physical energy.'
    },
    Mercury: {
      element: 'Earth',
      modality: 'Mutable',
      governs: 'Communication, intellect, learning, analysis',
      strength: 'Intelligence, wit, adaptability, curiosity',
      challenges: 'Overthinking, restlessness, nervousness, superficiality',
      description: 'Your mind and communication style. How you think, learn, and express ideas.'
    },
    Jupiter: {
      element: 'Fire',
      modality: 'Mutable',
      governs: 'Expansion, wisdom, luck, philosophy',
      strength: 'Optimism, wisdom, generosity, growth',
      challenges: 'Excess, overconfidence, laziness, dogmatism',
      description: 'Your capacity for growth and abundance. How you seek meaning and expand horizons.'
    },
    Venus: {
      element: 'Earth',
      modality: 'Fixed',
      governs: 'Love, beauty, values, attraction',
      strength: 'Harmony, charm, artistic sense, diplomacy',
      challenges: 'Indulgence, vanity, dependency, conflict avoidance',
      description: 'Your love nature and values. How you attract, relate, and appreciate beauty.'
    },
    Saturn: {
      element: 'Earth',
      modality: 'Cardinal',
      governs: 'Structure, discipline, responsibility, limitation',
      strength: 'Discipline, responsibility, perseverance, wisdom',
      challenges: 'Restriction, pessimism, rigidity, fear',
      description: 'Your structure and maturity. How you handle responsibility and build lasting foundations.'
    },
    Rahu: {
      element: 'Air',
      modality: 'Mutable',
      governs: 'Obsession, disruption, foreign matters, innovation',
      strength: 'Intensity, innovation, breaking boundaries, transformation',
      challenges: 'Obsession, illusion, disruption, addiction',
      description: 'Your obsessions and where you seek intensity. The unconventional and transformative force.'
    },
    Ketu: {
      element: 'Fire',
      modality: 'Mutable',
      governs: 'Detachment, spirituality, past karma, liberation',
      strength: 'Wisdom, detachment, spirituality, intuition',
      challenges: 'Isolation, disconnection, escapism, confusion',
      description: 'Your path to liberation and spiritual growth. Where you release and find inner peace.'
    }
  };
  
  const handlePlanetClick = (planet) => {
    setFocusedPlanet(planet.planet === focusedPlanet ? null : planet.planet);
    if (onPlanetClick) onPlanetClick(planet);
  };
  
  return (
    <div className="relative w-full min-h-[600px] flex items-center justify-center py-10">
      {/* Background starfield effect */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.2
            }}
          />
        ))}
      </div>
      
      {/* Orbit rings */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 600">
        {/* Inner orbit ring */}
        <circle 
          cx="300" cy="300" r="180" 
          fill="none" 
          stroke={dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}
          strokeWidth="1"
          strokeDasharray="5,5"
        />
        {/* Outer orbit ring */}
        <circle 
          cx="300" cy="300" r="260" 
          fill="none" 
          stroke={dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.03)'}
          strokeWidth="1"
          strokeDasharray="3,7"
        />
      </svg>
      
      {/* HERO PLANET - Center */}
      <div className="absolute z-20 flex flex-col items-center">
        <div 
          className="cursor-pointer transition-transform duration-500 hover:scale-110"
          onClick={() => handlePlanetClick(hero)}
          onMouseEnter={() => setHoveredPlanet(hero.planet)}
          onMouseLeave={() => setHoveredPlanet(null)}
        >
          <PlanetSVG 
            planet={hero.planet} 
            size={200} 
            isHero={true}
            isHovered={hoveredPlanet === hero.planet}
            score={hero.score}
          />
        </div>
        
        {/* Hero info */}
        <div className="mt-4 text-center">
          <h3 className="text-3xl font-bold" style={{ color: hero.color }}>{hero.planet}</h3>
          <p className="text-lg mt-1" style={{ color: dark ? '#A0A0A0' : '#6E6E73' }}>
            {archetypes[hero.planet]}
          </p>
          <p className="text-sm mt-2 max-w-xs mx-auto" style={{ color: dark ? '#808080' : '#8E8E93' }}>
            Dominant force · {Math.round(hero.score)}% strength
          </p>
        </div>
        
        {/* Hero tooltip - Enhanced with characteristics */}
        {hoveredPlanet === hero.planet && (
          <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-72 p-4 rounded-2xl z-30"
            style={{ 
              backgroundColor: dark ? '#1A1A1A' : '#FFFFFF',
              boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
              border: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)'
            }}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold" style={{ color: hero.color }}>{hero.planet}</p>
              <p className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: hero.color + '20', color: hero.color }}>
                {Math.round(hero.score)}%
              </p>
            </div>
            <p className="text-xs font-medium mb-1" style={{ color: dark ? '#808080' : '#6E6E73' }}>
              {archetypes[hero.planet]} · {planetCharacteristics[hero.planet]?.element} · {planetCharacteristics[hero.planet]?.modality}
            </p>
            <p className="text-xs leading-relaxed mb-2" style={{ color: dark ? '#A0A0A0' : '#6E6E73' }}>
              {planetCharacteristics[hero.planet]?.description}
            </p>
            <div className="border-t pt-2 mt-2" style={{ borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}>
              <p className="text-[10px] mb-1" style={{ color: dark ? '#606060' : '#8E8E93' }}>
                <span className="font-medium">Strengths:</span> {planetCharacteristics[hero.planet]?.strength}
              </p>
              <p className="text-[10px]" style={{ color: dark ? '#606060' : '#8E8E93' }}>
                <span className="font-medium">Governs:</span> {planetCharacteristics[hero.planet]?.governs}
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* PRIMARY PLANETS - Inner orbit */}
      {primary.map((planet, index) => {
        const angle = (orbitRotation + index * 120) * (Math.PI / 180);
        const x = Math.cos(angle) * 180;
        const y = Math.sin(angle) * 180;
        
        return (
          <div
            key={planet.planet}
            className="absolute z-10 flex flex-col items-center cursor-pointer transition-transform duration-300 hover:scale-110"
            style={{
              transform: `translate(${x}px, ${y}px)`,
              left: '50%',
              top: '50%',
              marginLeft: '-50px',
              marginTop: '-50px'
            }}
            onClick={() => handlePlanetClick(planet)}
            onMouseEnter={() => setHoveredPlanet(planet.planet)}
            onMouseLeave={() => setHoveredPlanet(null)}
          >
            <PlanetSVG 
              planet={planet.planet} 
              size={100}
              isHovered={hoveredPlanet === planet.planet}
            />
            <span className="mt-2 text-xs font-medium" style={{ color: planet.color }}>
              {planet.planet}
            </span>
            
            {/* Tooltip - Enhanced with characteristics */}
            {hoveredPlanet === planet.planet && (
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-56 p-3 rounded-xl z-30"
                style={{ 
                  backgroundColor: dark ? '#1A1A1A' : '#FFFFFF',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  border: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)'
                }}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold" style={{ color: planet.color }}>{planet.planet}</p>
                  <p className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: planet.color + '20', color: planet.color }}>
                    {Math.round(planet.score)}%
                  </p>
                </div>
                <p className="text-[10px] font-medium mb-1" style={{ color: dark ? '#808080' : '#6E6E73' }}>
                  {archetypes[planet.planet]} · {planetCharacteristics[planet.planet]?.element}
                </p>
                <p className="text-[9px] leading-relaxed mb-2" style={{ color: dark ? '#A0A0A0' : '#6E6E73' }}>
                  {planetCharacteristics[planet.planet]?.description}
                </p>
                <div className="border-t pt-1.5" style={{ borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}>
                  <p className="text-[9px]" style={{ color: dark ? '#606060' : '#8E8E93' }}>
                    <span className="font-medium">Key:</span> {planetCharacteristics[planet.planet]?.strength.split(',')[0]}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
      
      {/* SECONDARY PLANETS - Outer orbit */}
      {showOuterOrbit && secondary.map((planet, index) => {
        const angle = (orbitRotation * 0.5 + index * (360 / secondary.length)) * (Math.PI / 180);
        const x = Math.cos(angle) * 260;
        const y = Math.sin(angle) * 260;
        
        return (
          <div
            key={planet.planet}
            className="absolute z-5 flex flex-col items-center cursor-pointer transition-all duration-300 hover:scale-125"
            style={{
              transform: `translate(${x}px, ${y}px)`,
              left: '50%',
              top: '50%',
              marginLeft: '-30px',
              marginTop: '-30px'
            }}
            onClick={() => handlePlanetClick(planet)}
            onMouseEnter={() => setHoveredPlanet(planet.planet)}
            onMouseLeave={() => setHoveredPlanet(null)}
          >
            <PlanetSVG 
              planet={planet.planet} 
              size={60}
              isHovered={hoveredPlanet === planet.planet}
            />
            <span className="mt-1 text-[10px]" style={{ color: planet.color }}>
              {planet.planet}
            </span>
            
            {/* Tooltip for distant forces - Enhanced with characteristics */}
            {showOuterOrbit && hoveredPlanet === planet.planet && (
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-60 p-3 rounded-xl z-30"
                style={{ 
                  backgroundColor: dark ? '#1A1A1A' : '#FFFFFF',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  border: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)'
                }}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold" style={{ color: planet.color }}>{planet.planet}</p>
                  <p className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: planet.color + '20', color: planet.color }}>
                    {Math.round(planet.score)}%
                  </p>
                </div>
                <p className="text-[10px] font-medium mb-1" style={{ color: dark ? '#808080' : '#6E6E73' }}>
                  {archetypes[planet.planet]} · {planetCharacteristics[planet.planet]?.element} · Distant Force
                </p>
                <p className="text-[9px] leading-relaxed mb-2" style={{ color: dark ? '#A0A0A0' : '#6E6E73' }}>
                  {planetCharacteristics[planet.planet]?.description}
                </p>
                <div className="border-t pt-1.5" style={{ borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}>
                  <p className="text-[9px] mb-0.5" style={{ color: dark ? '#606060' : '#8E8E93' }}>
                    <span className="font-medium">Strengths:</span> {planetCharacteristics[planet.planet]?.strength}
                  </p>
                  <p className="text-[9px]" style={{ color: dark ? '#505050' : '#9E9E93' }}>
                    <span className="font-medium">Shadow:</span> {planetCharacteristics[planet.planet]?.challenges.split(',')[0]}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
      
      {/* Toggle outer orbit */}
      <button
        onClick={() => setShowOuterOrbit(!showOuterOrbit)}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full text-sm font-medium transition-all hover:scale-105 z-30"
        style={{ 
          backgroundColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          color: dark ? '#A0A0A0' : '#6E6E73'
        }}
      >
        {showOuterOrbit ? 'Hide' : 'Show'} {secondary.length} distant forces
      </button>
      
      <style>{`
        @keyframes pulse-hero {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        .pulse-hero {
          animation: pulse-hero 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
