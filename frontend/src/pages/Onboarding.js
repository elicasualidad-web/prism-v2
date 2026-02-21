import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { CalendarIcon, MapPin, Clock, ArrowRight, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Paris',
  'Europe/Berlin', 'Europe/Moscow', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Bangkok',
  'Asia/Shanghai', 'Asia/Tokyo', 'Asia/Seoul', 'Australia/Sydney',
  'Pacific/Auckland', 'Africa/Cairo', 'America/Sao_Paulo'
];

const MODES = [
  { value: 'intimacy', label: 'Intimacy', desc: 'Find deep 1:1 connections with structural alignment', color: '#F4B6B6' },
  { value: 'friendship', label: 'Friendship', desc: 'Discover compatible behavioral rhythms for lasting bonds', color: '#B7D3F2' },
  { value: 'collaboration', label: 'Collaboration', desc: 'Form high-coherence teams and partnerships', color: '#BFD8C1' },
];

const EXPOSURE_LEVELS = [
  { value: 'ghost', label: 'Ghost', desc: 'Minimal visibility — browse without being seen' },
  { value: 'vibe', label: 'Vibe', desc: 'Show behavioral tendencies, hide specifics' },
  { value: 'dynamics', label: 'Dynamics', desc: 'Full derived intelligence visible to connections' },
];

export default function Onboarding() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [birthDate, setBirthDate] = useState(null);
  const [birthTime, setBirthTime] = useState('');
  const [tz, setTz] = useState('America/New_York');
  const [city, setCity] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [primaryMode, setPrimaryMode] = useState('intimacy');
  const [exposureLevel, setExposureLevel] = useState('dynamics');
  const [citySuggestions, setCitySuggestions] = useState([]);

  const handleSubmit = async () => {
    if (!birthDate || !birthTime || !city || !lat || !lng) {
      toast.error('Please fill in all birth data fields');
      return;
    }
    setLoading(true);
    try {
      const result = await api.onboard({
        birth_date: format(birthDate, 'yyyy-MM-dd'),
        birth_time: birthTime,
        timezone: tz,
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        city,
        display_name: displayName,
        primary_mode: primaryMode,
        exposure_level: exposureLevel,
      });
      toast.success('Profile computed successfully');
      const updatedUser = await api.getMe();
      setUser(updatedUser);
      navigate('/dashboard', { replace: true });
    } catch (e) {
      toast.error(e.message || 'Onboarding failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center px-4 py-12" data-testid="onboarding-page">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-300 ${s <= step ? 'bg-[#2D2A26]' : 'bg-[#EAE5DD]'}`} />
          ))}
        </div>

        <div className="bg-[#FAF8F4] border border-[#EAE5DD] rounded-2xl p-8 prism-shadow animate-fade-in">
          {/* Step 1: Birth Data */}
          {step === 1 && (
            <div>
              <h2 className="text-3xl font-normal text-[#2D2A26] mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Your Birth Data
              </h2>
              <p className="text-sm text-[#5C5852] mb-8">This data is encrypted and never shared. Only derived intelligence is visible.</p>

              <div className="space-y-5">
                <div>
                  <Label className="text-[#2D2A26] text-sm font-medium mb-2 block">Display Name</Label>
                  <Input
                    data-testid="onboarding-name"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="How others see you"
                    className="bg-[#F6F3ED] border-[#EAE5DD] focus:border-[#2D2A26] rounded-lg"
                  />
                </div>

                <div>
                  <Label className="text-[#2D2A26] text-sm font-medium mb-2 block">Date of Birth</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        data-testid="onboarding-birth-date"
                        variant="outline"
                        className="w-full justify-start text-left font-normal bg-[#F6F3ED] border-[#EAE5DD] hover:bg-[#F4EFE7] rounded-lg"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-[#8C8882]" strokeWidth={1.5} />
                        {birthDate ? format(birthDate, 'MMMM d, yyyy') : <span className="text-[#8C8882]">Select date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-[#FAF8F4] border-[#EAE5DD]" align="start">
                      <Calendar
                        mode="single"
                        selected={birthDate}
                        onSelect={setBirthDate}
                        captionLayout="dropdown-buttons"
                        fromYear={1940}
                        toYear={2010}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label className="text-[#2D2A26] text-sm font-medium mb-2 block">
                    <Clock className="inline w-4 h-4 mr-1" strokeWidth={1.5} /> Exact Time of Birth
                  </Label>
                  <Input
                    data-testid="onboarding-birth-time"
                    type="time"
                    value={birthTime}
                    onChange={e => setBirthTime(e.target.value)}
                    className="bg-[#F6F3ED] border-[#EAE5DD] focus:border-[#2D2A26] rounded-lg"
                  />
                </div>

                <div>
                  <Label className="text-[#2D2A26] text-sm font-medium mb-2 block">Timezone</Label>
                  <Select value={tz} onValueChange={setTz}>
                    <SelectTrigger data-testid="onboarding-timezone" className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#FAF8F4] border-[#EAE5DD]">
                      {TIMEZONES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-[#2D2A26] text-sm font-medium mb-2 block">
                    <MapPin className="inline w-4 h-4 mr-1" strokeWidth={1.5} /> Birth City
                  </Label>
                  <div className="relative">
                    <Input
                      data-testid="onboarding-city"
                      value={city}
                      onChange={e => {
                        setCity(e.target.value);
                        if (e.target.value.length >= 2) {
                          fetch(`${process.env.REACT_APP_BACKEND_URL}/api/cities/search?q=${encodeURIComponent(e.target.value)}&limit=6`)
                            .then(r => r.json())
                            .then(setCitySuggestions)
                            .catch(() => {});
                        } else {
                          setCitySuggestions([]);
                        }
                      }}
                      placeholder="Start typing a city name..."
                      className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"
                      autoComplete="off"
                    />
                    {citySuggestions.length > 0 && (
                      <div className="absolute z-20 top-full mt-1 w-full bg-[#FAF8F4] border border-[#EAE5DD] rounded-xl shadow-lg overflow-hidden">
                        {citySuggestions.map((s, i) => (
                          <button
                            key={i}
                            type="button"
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#F4EFE7] transition-colors flex justify-between items-center"
                            onClick={() => {
                              setCity(s.city);
                              setLat(String(s.lat));
                              setLng(String(s.lng));
                              setTz(s.tz);
                              setCitySuggestions([]);
                            }}
                          >
                            <span className="text-[#2D2A26]">{s.city}, {s.country}</span>
                            <span className="text-xs text-[#8C8882]">{s.tz}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {lat && lng && (
                    <p className="text-xs text-[#8C8882] mt-1">
                      Coordinates: {parseFloat(lat).toFixed(4)}, {parseFloat(lng).toFixed(4)} · {tz}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[#2D2A26] text-xs font-medium mb-1 block text-[#8C8882]">Latitude (auto-filled)</Label>
                    <Input
                      data-testid="onboarding-lat"
                      type="number"
                      step="any"
                      value={lat}
                      onChange={e => setLat(e.target.value)}
                      placeholder="40.7128"
                      className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-[#2D2A26] text-xs font-medium mb-1 block text-[#8C8882]">Longitude (auto-filled)</Label>
                    <Input
                      data-testid="onboarding-lng"
                      type="number"
                      step="any"
                      value={lng}
                      onChange={e => setLng(e.target.value)}
                      placeholder="-74.0060"
                      className="bg-[#F6F3ED] border-[#EAE5DD] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <Button
                data-testid="onboarding-next-1"
                onClick={() => setStep(2)}
                className="w-full mt-8 bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg py-5 gap-2"
              >
                Continue <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Button>
            </div>
          )}

          {/* Step 2: Discovery Mode */}
          {step === 2 && (
            <div>
              <h2 className="text-3xl font-normal text-[#2D2A26] mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Discovery Mode
              </h2>
              <p className="text-sm text-[#5C5852] mb-8">Choose your primary lens for discovering connections.</p>

              <div className="space-y-3">
                {MODES.map(m => (
                  <button
                    key={m.value}
                    data-testid={`onboarding-mode-${m.value}`}
                    onClick={() => setPrimaryMode(m.value)}
                    className={`w-full text-left p-5 rounded-xl border transition-all duration-200 ${
                      primaryMode === m.value
                        ? 'border-[#2D2A26] bg-[#F6F3ED]'
                        : 'border-[#EAE5DD] bg-[#FAF8F4] hover:border-[#2D2A26]/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: m.color }} />
                      <span className="font-medium text-[#2D2A26]">{m.label}</span>
                    </div>
                    <p className="text-sm text-[#5C5852] mt-2 ml-6">{m.desc}</p>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-8">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 border-[#EAE5DD] rounded-lg py-5 gap-2">
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
                </Button>
                <Button
                  data-testid="onboarding-next-2"
                  onClick={() => setStep(3)}
                  className="flex-1 bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg py-5 gap-2"
                >
                  Continue <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Exposure Level */}
          {step === 3 && (
            <div>
              <h2 className="text-3xl font-normal text-[#2D2A26] mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Exposure Level
              </h2>
              <p className="text-sm text-[#5C5852] mb-8">Control how much of your derived intelligence others can see.</p>

              <div className="space-y-3">
                {EXPOSURE_LEVELS.map(e => (
                  <button
                    key={e.value}
                    data-testid={`onboarding-exposure-${e.value}`}
                    onClick={() => setExposureLevel(e.value)}
                    className={`w-full text-left p-5 rounded-xl border transition-all duration-200 ${
                      exposureLevel === e.value
                        ? 'border-[#2D2A26] bg-[#F6F3ED]'
                        : 'border-[#EAE5DD] bg-[#FAF8F4] hover:border-[#2D2A26]/30'
                    }`}
                  >
                    <span className="font-medium text-[#2D2A26]">{e.label}</span>
                    <p className="text-sm text-[#5C5852] mt-1">{e.desc}</p>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-8">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1 border-[#EAE5DD] rounded-lg py-5 gap-2">
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back
                </Button>
                <Button
                  data-testid="onboarding-submit"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-[#2D2A26] text-[#FAF8F4] hover:bg-[#2D2A26]/90 rounded-lg py-5 gap-2"
                >
                  {loading ? 'Computing Profile...' : 'Compute My Profile'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
