import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useI18n } from "../contexts/I18nContext";
import Navigation from "../components/Navigation";
import EmotionalWeather from "../components/EmotionalWeather";
import PlutchikWheel from "../components/PlutchikWheel";
import ArchetypeSymbol from "../components/ArchetypeSymbol";
import { ArrowLeft } from "lucide-react";

export default function Report() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weatherMode, setWeatherMode] = useState("good");

  useEffect(() => {
    setLoading(true);
    api
      .getInterpretation(userId, lang)
      .then(setData)
      .catch((e) => {
        if (e.status === 403) {
          toast.error("Connect first to view the full report");
        }
        navigate("/discover");
      })
      .finally(() => setLoading(false));
  }, [userId, lang, navigate]); // re-fetches when lang changes

  if (loading)
    return (
      <div className="min-h-screen bg-[#F6F3ED] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-[#2D2A26] border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (!data) return null;

  const rj = data.report_json;
  const sections = rj.sections;
  const secMap = {};
  sections.forEach((s) => {
    secMap[s.id] = s;
  });

  const nameA = secMap.psych_core?.persona_a?.name || "Person A";
  const nameB = secMap.psych_core?.persona_b?.name || "Person B";

  return (
    <div className="min-h-screen bg-[#F6F3ED]" data-testid="report-page">
      <Navigation />
      <main className="max-w-3xl mx-auto px-6 py-8">
        <button
          data-testid="report-back-btn"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#5C5852] hover:text-[#2D2A26] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> {t("common.back")}
        </button>

        {/* ═══ HERO: Names + One-Line Truth ═══ */}
        <div className="text-center mb-4 animate-fade-in">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-3">
            {t("report.full_report")}
          </p>
          <h1 className="text-3xl md:text-4xl font-light text-[#2D2A26] tracking-tight mb-2">
            {nameA} <span className="text-[#8C8882] font-normal">×</span>{" "}
            {nameB}
          </h1>
          {rj.match_type && (
            <div className="flex items-center justify-center gap-2 mb-6">
              <ArchetypeSymbol type={rj.match_type} size={18} />
              <span className="text-sm text-[#5C5852]">
                {rj.match_type_display || rj.match_type}
              </span>
            </div>
          )}
        </div>

        {/* ONE-LINE TRUTH — hero treatment, not a card */}
        {secMap.one_line_truth?.line && (
          <div
            className="mb-12 animate-fade-in"
            data-testid="report-section-one_line_truth"
          >
            <div className="py-8 text-center">
              <p className="text-xl md:text-2xl font-light text-[#2D2A26] leading-relaxed max-w-lg mx-auto">
                {secMap.one_line_truth.line}
              </p>
            </div>
            <div className="w-16 h-px bg-[#2D2A26]/20 mx-auto" />
          </div>
        )}

        {/* ═══ V2 INTERPRETATION LAYER ═══ */}
        {rj.interpretation_v2?.enabled && (
          <div
            className="mb-12 animate-fade-in"
            data-testid="report-section-v2-interpretation"
          >
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#8C8882] mb-6 text-center">
              Behavioral Profile
            </p>

            {/* Dominant Forces */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Person A */}
              <div className="p-5 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4]">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-3">
                  {nameA}'s Key Strengths
                </p>
                {rj.interpretation_v2.person_a?.dominant_planets
                  ?.slice(0, 3)
                  .map(([planet, score], i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between mb-2"
                    >
                      <span className="text-sm text-[#2D2A26]">{planet}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2E5BFF] rounded-full"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#8C8882] w-8 text-right">
                          {score}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Person B */}
              <div className="p-5 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4]">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-3">
                  {nameB}'s Key Strengths
                </p>
                {rj.interpretation_v2.person_b?.dominant_planets
                  ?.slice(0, 3)
                  .map(([planet, score], i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between mb-2"
                    >
                      <span className="text-sm text-[#2D2A26]">{planet}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-[#EAE5DD] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#E10600] rounded-full"
                            style={{ width: `${score}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#8C8882] w-8 text-right">
                          {score}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Ratio Language */}
            {(rj.interpretation_v2.person_a?.ratio_language
              ?.drive_vs_structure ||
              rj.interpretation_v2.person_b?.ratio_language
                ?.drive_vs_structure) && (
              <div className="mb-8 p-5 rounded-xl border border-[#EAE5DD]">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-4">
                  How You Operate
                </p>
                <div className="grid md:grid-cols-2 gap-6">
                  {rj.interpretation_v2.person_a?.ratio_language
                    ?.drive_vs_structure && (
                    <div>
                      <p className="text-xs text-[#8C8882] mb-1">{nameA}</p>
                      <p className="text-sm text-[#2D2A26]">
                        {
                          rj.interpretation_v2.person_a.ratio_language
                            .drive_vs_structure[1]
                        }
                      </p>
                    </div>
                  )}
                  {rj.interpretation_v2.person_b?.ratio_language
                    ?.drive_vs_structure && (
                    <div>
                      <p className="text-xs text-[#8C8882] mb-1">{nameB}</p>
                      <p className="text-sm text-[#2D2A26]">
                        {
                          rj.interpretation_v2.person_b.ratio_language
                            .drive_vs_structure[1]
                        }
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pair Comparison */}
            {rj.interpretation_v2.pair_comparison?.drive_vs_structure && (
              <div className="p-5 rounded-xl bg-[#F4EFE7] border border-[#EAE5DD]">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">
                  How You Differ
                </p>
                <p className="text-sm text-[#2D2A26] italic">
                  {rj.interpretation_v2.pair_comparison.drive_vs_structure}
                </p>
              </div>
            )}

            {/* Warnings */}
            {(rj.interpretation_v2.person_a?.warnings?.length > 0 ||
              rj.interpretation_v2.person_b?.warnings?.length > 0) && (
              <div className="mt-6 space-y-2">
                {rj.interpretation_v2.person_a?.warnings?.map((warning, i) => (
                  <div
                    key={`a-${i}`}
                    className="p-3 rounded-lg bg-[#E10600]/10 border-l-2 border-[#E10600]"
                  >
                    <p className="text-xs text-[#8C8882] mb-1">{nameA}</p>
                    <p className="text-sm text-[#2D2A26]">{warning}</p>
                  </div>
                ))}
                {rj.interpretation_v2.person_b?.warnings?.map((warning, i) => (
                  <div
                    key={`b-${i}`}
                    className="p-3 rounded-lg bg-[#E10600]/10 border-l-2 border-[#E10600]"
                  >
                    <p className="text-xs text-[#8C8882] mb-1">{nameB}</p>
                    <p className="text-sm text-[#2D2A26]">{warning}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* POLARITY AXIS — visual tension */}
        {secMap.core_polarity && (
          <div
            className="mb-10 animate-fade-in"
            data-testid="report-section-core_polarity"
          >
            <PolarityAxis
              label={rj.polarity_key?.replace(/_/g, " ")}
              lines={secMap.core_polarity.lines}
              capstone={secMap.core_polarity.capstone}
              nameA={nameA}
              nameB={nameB}
            />
          </div>
        )}

        {/* ═══ LAYER 1: DIAGNOSTIC ═══ */}
        {/* Emotional Weather — interactive toggle */}
        {data.plutchik && (
          <div className="mb-8 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882]">
                {t("report.emotional_weather")}
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => setWeatherMode("good")}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono transition-all ${weatherMode === "good" ? "bg-[#7ED321] text-[#2D2A26]" : "bg-[#F4EFE7] text-[#8C8882]"}`}
                >
                  {t("report.when_works")}
                </button>
                <button
                  onClick={() => setWeatherMode("stress")}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono transition-all ${weatherMode === "stress" ? "bg-[#E10600] text-[#2D2A26]" : "bg-[#F4EFE7] text-[#8C8882]"}`}
                >
                  {t("report.under_stress")}
                </button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex justify-center">
                <PlutchikWheel
                  goodVector={
                    weatherMode === "good"
                      ? data.plutchik.good_state?.vector
                      : null
                  }
                  stressVector={
                    weatherMode === "stress"
                      ? data.plutchik.stress_state?.vector
                      : null
                  }
                  size={240}
                />
              </div>
              <EmotionalWeather plutchik={data.plutchik} />
            </div>
          </div>
        )}

        {/* Scores — compact horizontal */}
        {secMap.scores && (
          <div
            className="flex flex-wrap gap-3 mb-10 animate-fade-in"
            data-testid="report-section-scores"
          >
            {[
              {
                label: t("report.safety"),
                value: secMap.scores.security,
                color: "#FFD400",
              },
              {
                label: t("report.chemistry"),
                value: secMap.scores.tension,
                color: "#E10600",
              },
              {
                label: t("report.long_term"),
                value: secMap.scores.long_term,
                color: "#2E5BFF",
              },
              {
                label: t("report.recovery"),
                value: secMap.scores.recovery,
                color: "#7ED321",
              },
              {
                label: t("indices.charge"),
                value: secMap.scores.charge,
                color: "#6A00FF",
              },
              {
                label: t("indices.resilience"),
                value: secMap.scores.resilience,
                color: "#E10098",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="flex-1 min-w-[80px] text-center py-3 rounded-xl border border-[#EAE5DD] bg-[#FAF8F4]"
              >
                <div className="text-lg font-medium text-[#2D2A26]">
                  {s.value}
                </div>
                <div className="text-[8px] font-mono uppercase tracking-wider text-[#8C8882]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Charge × Resilience diagnostic */}
        {secMap.charge_resilience && (
          <div
            className="mb-10 animate-fade-in"
            data-testid="report-section-charge-resilience"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">
              {t("report.charge_resilience")}
            </p>
            <div className="flex items-center gap-4 mb-3">
              <span className="text-sm font-medium text-[#2D2A26]">
                {secMap.charge_resilience.label}
              </span>
              <span className="text-[10px] font-mono text-[#8C8882]">
                <span style={{ color: "#6A00FF" }}>
                  {secMap.charge_resilience.charge}
                </span>{" "}
                ×{" "}
                <span style={{ color: "#E10098" }}>
                  {secMap.charge_resilience.resilience}
                </span>
              </span>
            </div>
            <p className="text-sm text-[#5C5852] leading-relaxed mb-3">
              {secMap.charge_resilience.description}
            </p>
            <div className="p-3 rounded-lg bg-[#F4EFE7]">
              <p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">
                {t("report.best_move")}
              </p>
              <p className="text-sm text-[#2D2A26]">
                {secMap.charge_resilience.best_move}
              </p>
            </div>
          </div>
        )}

        {/* Core Mechanisms */}
        {secMap.mechanisms && (
          <div
            className="mb-10 animate-fade-in"
            data-testid="report-section-mechanisms"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-4">
              {t("report.how_system_works")}
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {["persona_a", "persona_b"].map((key) => {
                const p = secMap.mechanisms[key];
                return p?.core_mechanism ? (
                  <div key={key} className="p-3 rounded-lg bg-[#F4EFE7]">
                    <p className="text-[10px] text-[#8C8882] mb-1">{p.name}</p>
                    <p className="text-sm text-[#2D2A26]">{p.core_mechanism}</p>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}

        {/* ═══ LAYER 2: PATTERN ═══ */}
        {/* Psych Core — side by side, not cards */}
        {secMap.psych_core && (
          <div className="mb-10" data-testid="report-section-psych_core">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-5">
              {t("report.how_each_bonds")}
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              {["persona_a", "persona_b"].map((key) => {
                const p = secMap.psych_core[key];
                if (!p) return null;
                return (
                  <div key={key}>
                    <h3 className="text-lg font-medium text-[#2D2A26] mb-3">
                      {p.name}
                    </h3>
                    {p.bonding_lines?.map((b, i) => (
                      <p
                        key={i}
                        className="text-sm text-[#5C5852] leading-relaxed mb-1.5"
                      >
                        {b}
                      </p>
                    ))}
                    {p.stress_lines?.length > 0 && (
                      <div className="mt-3 pl-3 border-l-2 border-[#FF5A00]">
                        <p className="text-[9px] font-mono uppercase text-[#8C8882] mb-1">
                          {t("report.under_stress")}
                        </p>
                        {p.stress_lines.map((sl, i) => (
                          <p key={i} className="text-sm text-[#5C5852] mb-1">
                            {sl}
                          </p>
                        ))}
                      </div>
                    )}
                    {p.attachment_line && (
                      <p className="text-xs text-[#8C8882] italic mt-3">
                        {p.attachment_line}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Friction Pattern — numbered loop, no card */}
        {secMap.friction_pattern && (
          <div className="mb-10" data-testid="report-section-friction_pattern">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">
              {t("report.the_loop")}
            </p>
            <p className="text-sm text-[#5C5852] mb-4">
              {secMap.friction_pattern.intro}
            </p>
            <div className="relative pl-8 space-y-4 mb-4">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-[#FF5A00]/40" />
              {secMap.friction_pattern.steps?.map((step, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-5 w-6 h-6 rounded-full bg-[#FF5A00]/20 flex items-center justify-center text-[10px] font-mono text-[#5C5852]">
                    {i + 1}
                  </div>
                  <p className="text-sm text-[#2D2A26]">
                    {step.replace(/^\d+\.\s*\d*\.\s*/, "").replace(/^\t/, "")}
                  </p>
                </div>
              ))}
            </div>
            {secMap.friction_pattern.tagline && (
              <p className="text-sm text-[#5C5852] italic">
                {secMap.friction_pattern.tagline}
              </p>
            )}
          </div>
        )}

        {/* Attraction — full width, no container */}
        {secMap.attraction && (
          <div className="mb-10" data-testid="report-section-attraction">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">
              {t("report.what_attraction_about")}
            </p>
            <p className="text-sm text-[#5C5852] mb-4">
              {secMap.attraction.intro}
            </p>
            {secMap.attraction.bullets?.map((b, i) => (
              <p
                key={i}
                className="text-sm text-[#2D2A26] mb-1.5 flex items-start gap-2"
              >
                <span className="w-1 h-1 rounded-full mt-2 flex-shrink-0 bg-[#E10098]" />
                {b.replace(/^[•\-]\s*/, "")}
              </p>
            ))}
            {secMap.attraction.warning && (
              <div className="mt-4 py-3 px-4 rounded-lg bg-[#E10600]/10 border-l-2 border-[#E40303]">
                <p className="text-sm text-[#2D2A26]">
                  {secMap.attraction.warning}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ═══ LAYER 3: STRATEGIC — green vs red contrast ═══ */}
        <div className="grid md:grid-cols-2 gap-0 mb-10 rounded-2xl overflow-hidden border border-[#EAE5DD]">
          {/* Make it work — green */}
          {secMap.make_it_work && (
            <div
              className="p-6 bg-[#2D9B2D]/5"
              data-testid="report-section-make_it_work"
            >
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#2D9B2D] mb-3">
                {t("report.what_makes_work")}
              </p>
              {secMap.make_it_work.intro && (
                <p className="text-sm text-[#5C5852] mb-3">
                  {secMap.make_it_work.intro}
                </p>
              )}
              {secMap.make_it_work.bullets?.map((b, i) => (
                <p
                  key={i}
                  className="text-sm text-[#2D2A26] mb-1.5 flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#2D9B2D]" />
                  {b.replace(/^[•\-]\s*/, "")}
                </p>
              ))}
              {secMap.make_it_work.capstone && (
                <p className="text-xs text-[#2D9B2D] italic mt-3">
                  {secMap.make_it_work.capstone}
                </p>
              )}
            </div>
          )}
          {/* Breaks it — red */}
          {secMap.breaks_it && (
            <div
              className="p-6 bg-[#E40303]/5 border-l border-[#EAE5DD]"
              data-testid="report-section-breaks_it"
            >
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#E40303] mb-3">
                {t("report.what_breaks")}
              </p>
              {secMap.breaks_it.intro && (
                <p className="text-sm text-[#5C5852] mb-3">
                  {secMap.breaks_it.intro}
                </p>
              )}
              {secMap.breaks_it.bullets?.map((b, i) => (
                <p
                  key={i}
                  className="text-sm text-[#2D2A26] mb-1.5 flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-[#E40303]" />
                  {b.replace(/^[•\-]\s*/, "")}
                </p>
              ))}
              {secMap.breaks_it.capstone && (
                <p className="text-xs text-[#E40303] italic mt-3">
                  {secMap.breaks_it.capstone}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Power Dynamic — minimal, no card */}
        {secMap.power_dynamic && (
          <div className="mb-10" data-testid="report-section-power_dynamic">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-2">
              {t("report.who_carries")}
            </p>
            {secMap.power_dynamic.lines?.map((l, i) => (
              <p
                key={i}
                className="text-sm text-[#2D2A26] leading-relaxed mb-1.5"
              >
                {l}
              </p>
            ))}
          </div>
        )}

        {/* Honest Read — different texture */}
        {secMap.honest_read && (
          <div
            className="mb-10 py-6 border-t border-b border-[#EAE5DD]"
            data-testid="report-section-honest_read"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-4">
              {t("report.honest_read")}
            </p>
            {secMap.honest_read.intro && (
              <p className="text-sm text-[#5C5852] mb-3">
                {secMap.honest_read.intro}
              </p>
            )}
            {secMap.honest_read.bullets?.map((b, i) => (
              <p
                key={i}
                className="text-sm text-[#2D2A26] leading-relaxed mb-2"
              >
                {b.replace(/^[•\-]\s*/, "")}
              </p>
            ))}
            {secMap.honest_read.closer && (
              <p className="text-sm text-[#5C5852] italic mt-4">
                {secMap.honest_read.closer}
              </p>
            )}
          </div>
        )}

        {/* ═══ ENHANCEMENTS v1.1 ═══ */}

        {/* 1. Confidence Qualifiers — trust indicators */}
        {secMap.confidence_qualifiers && (
          <div
            className="mb-10 p-5 rounded-xl bg-[#F4EFE7] border border-[#EAE5DD]"
            data-testid="report-section-confidence"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-4">
              {t("report.confidence") || "How confident is this reading"}
            </p>
            <div className="space-y-2">
              {Object.entries(secMap.confidence_qualifiers.indices || {}).map(
                ([key, data]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-[#5C5852] capitalize">
                      {key}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#2D2A26]">
                        {data.score}
                      </span>
                      <span className="text-xs text-[#8C8882] italic">
                        {data.confidence}
                      </span>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        )}

        {/* 2. Catch It Early — timing cues */}
        {secMap.catch_it_early && (
          <div className="mb-10" data-testid="report-section-catch-early">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#FF5A00] mb-3">
              {t("report.catch_early") || "Catch it early"}
            </p>
            <div className="py-4 px-5 rounded-lg bg-[#FF5A00]/5 border-l-2 border-[#FF5A00]">
              <p className="text-sm text-[#2D2A26] font-medium">
                {secMap.catch_it_early.moment}
              </p>
            </div>
          </div>
        )}

        {/* 3. You Both — similarity/difference */}
        {secMap.you_both && (
          <div className="mb-10" data-testid="report-section-you-both">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-3">
              {t("report.you_both") || "What you share"}
            </p>
            <p className="text-sm text-[#2D2A26] leading-relaxed">
              {secMap.you_both.comparison}
            </p>
          </div>
        )}

        {/* 4. Temporal Framing — right now context */}
        {secMap.temporal_framing && (
          <div className="mb-10" data-testid="report-section-temporal">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#00C2D1] mb-3">
              {t("report.right_now") || "Right now"}
            </p>
            <p className="text-sm text-[#5C5852] italic">
              {secMap.temporal_framing.prefix}
            </p>
          </div>
        )}

        {/* 5. Expanded Capstone — deeper pattern */}
        {secMap.expanded_capstone && (
          <div
            className="mb-10 py-6 px-5 rounded-xl bg-[#6B3FA0]/5 border border-[#6B3FA0]/20"
            data-testid="report-section-expanded"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#6B3FA0] mb-3">
              {t("report.deeper_pattern") || "The deeper pattern"}
            </p>
            <p className="text-sm text-[#2D2A26] leading-relaxed">
              {secMap.expanded_capstone.capstone}
            </p>
          </div>
        )}

        {/* 6. Combo Traits — unique patterns */}
        {secMap.combo_traits && (
          <div className="mb-10" data-testid="report-section-combo">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C8882] mb-4">
              {t("report.unique_pattern") || "Your unique pattern"}
            </p>
            <div className="space-y-3">
              {secMap.combo_traits.persona_a?.trait && (
                <div className="p-4 rounded-lg bg-[#F4EFE7]">
                  <p className="text-xs text-[#8C8882] mb-1">
                    {secMap.combo_traits.persona_a.name || nameA}
                  </p>
                  <p className="text-sm text-[#2D2A26]">
                    {secMap.combo_traits.persona_a.trait}
                  </p>
                </div>
              )}
              {secMap.combo_traits.persona_b?.trait && (
                <div className="p-4 rounded-lg bg-[#F4EFE7]">
                  <p className="text-xs text-[#8C8882] mb-1">
                    {secMap.combo_traits.persona_b.name || nameB}
                  </p>
                  <p className="text-sm text-[#2D2A26]">
                    {secMap.combo_traits.persona_b.trait}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer spacer */}
        <div className="h-12" />
      </main>
    </div>
  );
}

/* Polarity Axis — visual tension between two poles */
function PolarityAxis({ label, lines, capstone, nameA, nameB }) {
  if (!label) return null;

  const poles = label.split("vs").map((s) => s.trim());
  const poleA = poles[0] || "A";
  const poleB = poles[1] || "B";

  return (
    <div>
      {/* Axis bar */}
      <div className="relative mb-6">
        <div className="h-px bg-[#2D2A26]/15 w-full" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#6B3FA0]" />
          <span className="text-xs font-medium text-[#2D2A26] capitalize">
            {poleA}
          </span>
          <span className="text-[10px] text-[#8C8882]">{nameA}</span>
        </div>
        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <span className="text-[10px] text-[#8C8882]">{nameB}</span>
          <span className="text-xs font-medium text-[#2D2A26] capitalize">
            {poleB}
          </span>
          <div className="w-2 h-2 rounded-full bg-[#D63384]" />
        </div>
      </div>

      {/* Lines */}
      {lines?.map((l, i) => (
        <p key={i} className="text-sm text-[#5C5852] leading-relaxed mb-1.5">
          {l}
        </p>
      ))}
      {capstone && (
        <p className="text-sm text-[#2D2A26] font-medium mt-3">{capstone}</p>
      )}
    </div>
  );
}
