import { cache } from "react";
import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "@/components/Link";
import {
  getTakeoffById,
  getCachedTakeoffCalendarHeatmap,
  getCachedTakeoffMonthlyStats,
  getCachedTakeoffHourlyDistribution,
  getCachedTakeoffDayOfWeek,
  getCachedTakeoffDistanceHistogram,
  getCachedTakeoffTop10,
  getCachedTakeoffRecentFlights,
  getCachedTakeoffWingClasses,
  getCachedTakeoffTopGliders,
  getCachedTakeoffYearlyTrend,
  getCachedTakeoffBusiestDays,
} from "@/lib/queries/takeoffs";
import { slugify, formatDate } from "@/lib/utils";
import TakeoffDetailCharts from "@/components/TakeoffDetailCharts";
import TakeoffFlightsTable from "@/components/TakeoffFlightsTable";
import { JsonLd } from "@/components/JsonLd";
import { getBaseUrl } from "@/lib/seo";

const getCachedTakeoff = cache((id: number) => getTakeoffById(id));

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: rawId } = await params;
  const id = parseInt(rawId.split("-")[0]);
  if (isNaN(id)) return {};
  const takeoff = await getCachedTakeoff(id);
  if (!takeoff) return {};
  const t = await getTranslations("takeoffDetail");
  const ts = await getTranslations("seo");
  const name = (takeoff as any).name;
  return {
    title: `${name} | ${t("pageType")}`,
    description: ts("takeoffDetailDescription", { name }),
    alternates: { canonical: `/takeoffs/${id}-${slugify(name)}` },
  };
}

export default async function TakeoffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const locale = await getLocale();
  const t = await getTranslations("takeoffDetail");
  const { id: rawId } = await params;
  const id = parseInt(rawId.split("-")[0]);
  if (isNaN(id)) notFound();

  const takeoff = await getCachedTakeoff(id);
  if (!takeoff) notFound();

  const [calendar, monthly, hourly, dow, distHist, top10, recentFlights, wingClasses, topGliders, yearly, busiest] =
    await Promise.all([
      getCachedTakeoffCalendarHeatmap(id),
      getCachedTakeoffMonthlyStats(id),
      getCachedTakeoffHourlyDistribution(id),
      getCachedTakeoffDayOfWeek(id),
      getCachedTakeoffDistanceHistogram(id),
      getCachedTakeoffTop10(id),
      getCachedTakeoffRecentFlights(id),
      getCachedTakeoffWingClasses(id),
      getCachedTakeoffTopGliders(id),
      getCachedTakeoffYearlyTrend(id),
      getCachedTakeoffBusiestDays(id),
    ]);

  const totalFlights = (yearly as any[]).reduce((s: number, y: any) => s + y.flight_count, 0);
  const xcPotential = top10.length > 0
    ? (top10 as any[]).reduce((s: number, f: any) => s + Number(f.distance_km), 0) / top10.length
    : 0;

  return (
    <div className="space-y-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Place",
          name: (takeoff as any).name,
          geo: {
            "@type": "GeoCoordinates",
            latitude: Number((takeoff as any).lat),
            longitude: Number((takeoff as any).lng),
          },
          url: `${getBaseUrl()}/takeoffs/${id}-${slugify((takeoff as any).name)}`,
        }}
      />
      {/* Header */}
      <div>
        <Link href="/takeoffs" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
          &larr; {t("backToTakeoffs")}
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{(takeoff as any).name}</h1>
        <div className="flex gap-3 text-sm text-gray-500 mt-1">
          <span>{Number((takeoff as any).lat).toFixed(4)}, {Number((takeoff as any).lng).toFixed(4)}</span>
          <a
            href={`https://www.google.com/maps?q=${(takeoff as any).lat},${(takeoff as any).lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {t("openInMaps")}
          </a>
        </div>
        <div className="flex gap-4 mt-2 text-sm">
          <span className="font-medium">{totalFlights} {t("pilotsCount")}</span>
        </div>
      </div>

      <TakeoffDetailCharts
        calendar={calendar as any}
        monthly={monthly as any}
        hourly={hourly as any}
        dow={dow as any}
        distHist={distHist as any}
        wingClasses={wingClasses as any}
        topGliders={topGliders as any}
        yearly={yearly as any}
        xcPotential={xcPotential}
      />

      {/* Top 10 Flights */}
      <TakeoffFlightsTable
        title={t("top10")}
        flights={top10 as any}
        locale={locale}
        takeoffName={(takeoff as any).name}
        labels={{
          date: t("date"),
          pilot: t("pilot"),
          glider: t("glider"),
          distance: t("distance"),
          score: t("score"),
          airtime: t("airtime"),
        }}
      />

      {/* Recent 10 Flights */}
      <TakeoffFlightsTable
        title={t("recentFlights")}
        flights={recentFlights as any}
        locale={locale}
        takeoffName={(takeoff as any).name}
        labels={{
          date: t("date"),
          pilot: t("pilot"),
          glider: t("glider"),
          distance: t("distance"),
          score: t("score"),
          airtime: t("airtime"),
        }}
      />

      {/* Busiest Days */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">{t("busiestDays")}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500">{t("date")}</th>
                <th className="px-2 py-2 text-right text-xs font-medium text-gray-500">{t("pilotsCount")}</th>
                <th className="px-2 py-2 text-right text-xs font-medium text-gray-500">{t("flights")}</th>
                <th className="px-2 py-2 text-right text-xs font-medium text-gray-500">{t("maxKm")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(busiest as any[]).map((d, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-2 py-2 text-gray-700">{formatDate(d.day, locale)}</td>
                  <td className="px-2 py-2 text-gray-700 text-right">{d.pilot_count}</td>
                  <td className="px-2 py-2 text-gray-700 text-right">{d.flight_count}</td>
                  <td className="px-2 py-2 font-medium text-right">{Number(d.max_distance).toFixed(1)} km</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
