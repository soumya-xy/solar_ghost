export interface MonthlyIrradiance {
  JAN: number;
  FEB: number;
  MAR: number;
  APR: number;
  MAY: number;
  JUN: number;
  JUL: number;
  AUG: number;
  SEP: number;
  OCT: number;
  NOV: number;
  DEC: number;
  ANN: number;
}

export interface FallbackRegion {
  regionName: string;
  avg: number;
  months: MonthlyIrradiance;
}

export const REGION_FALLBACKS: Record<string, FallbackRegion> = {
  northWest: {
    regionName: "North/West India (Rajasthan, Gujarat, MP)",
    avg: 5.5,
    months: { JAN: 4.2, FEB: 5.1, MAR: 6.2, APR: 6.9, MAY: 7.2, JUN: 6.1, JUL: 4.8, AUG: 4.5, SEP: 5.6, OCT: 5.5, NOV: 4.7, DEC: 3.9, ANN: 5.4 }
  },
  south: {
    regionName: "South India (Tamil Nadu, Karnataka, Kerala, AP, TS)",
    avg: 5.0,
    months: { JAN: 4.8, FEB: 5.6, MAR: 6.1, APR: 6.0, MAY: 5.5, JUN: 4.1, JUL: 3.9, AUG: 4.1, SEP: 4.6, OCT: 4.3, NOV: 4.0, DEC: 4.2, ANN: 4.9 }
  },
  eastNE: {
    regionName: "East/North-East India",
    avg: 4.2,
    months: { JAN: 3.5, FEB: 4.2, MAR: 4.9, APR: 5.2, MAY: 4.8, JUN: 3.8, JUL: 3.4, AUG: 3.7, SEP: 3.8, OCT: 4.1, NOV: 3.9, DEC: 3.4, ANN: 4.1 }
  },
  default: {
    regionName: "Central/Standard India Average",
    avg: 4.9,
    months: { JAN: 4.1, FEB: 5.0, MAR: 5.8, APR: 6.2, MAY: 6.0, JUN: 4.8, JUL: 4.0, AUG: 4.1, SEP: 4.7, OCT: 4.8, NOV: 4.3, DEC: 3.8, ANN: 4.8 }
  }
};

export function getFallbackIrradiance(lat: number, lon: number): FallbackRegion {
  // Simple latitude/longitude bounds for Indian region classification
  if (lat > 20 && lon < 80) {
    return REGION_FALLBACKS.northWest;
  } else if (lat < 16) {
    return REGION_FALLBACKS.south;
  } else if (lon > 84) {
    return REGION_FALLBACKS.eastNE;
  } else {
    return REGION_FALLBACKS.default;
  }
}

export async function fetchNasaIrradiance(lat: number, lon: number): Promise<{
  data: MonthlyIrradiance;
  isFallback: boolean;
  source: string;
}> {
  const url = `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=${lon.toFixed(4)}&latitude=${lat.toFixed(4)}&format=JSON&start=2001&end=2020`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`NASA POWER API HTTP error: ${response.status}`);
    }

    const json = await response.json();
    const parameter = json?.properties?.parameter?.ALLSKY_SFC_SW_DWN;

    if (parameter && (typeof parameter.ANN === 'number' || typeof parameter.ann === 'number')) {
      const getVal = (abbr: string, altKey: string): number => {
        if (typeof parameter[abbr] === 'number') return parameter[abbr];
        if (typeof parameter[altKey] === 'number') return parameter[altKey];
        // If months are 1-12
        const monthNum = {
          JAN: "1", FEB: "2", MAR: "3", APR: "4", MAY: "5", JUN: "6",
          JUL: "7", AUG: "8", SEP: "9", OCT: "10", NOV: "11", DEC: "12"
        }[abbr];
        if (monthNum && typeof parameter[monthNum] === 'number') {
          return parameter[monthNum];
        }
        return 4.5; // fallback default value for safe float
      };

      const data: MonthlyIrradiance = {
        JAN: getVal("JAN", "jan"),
        FEB: getVal("FEB", "feb"),
        MAR: getVal("MAR", "mar"),
        APR: getVal("APR", "apr"),
        MAY: getVal("MAY", "may"),
        JUN: getVal("JUN", "jun"),
        JUL: getVal("JUL", "jul"),
        AUG: getVal("AUG", "aug"),
        SEP: getVal("SEP", "sep"),
        OCT: getVal("OCT", "oct"),
        NOV: getVal("NOV", "nov"),
        DEC: getVal("DEC", "dec"),
        ANN: typeof parameter.ANN === 'number' ? parameter.ANN : (typeof parameter.ann === 'number' ? parameter.ann : 4.9)
      };

      return {
        data,
        isFallback: false,
        source: "NASA POWER Satellite Climatology (20-year average)"
      };
    } else {
      throw new Error("Invalid format in NASA POWER API response");
    }
  } catch (error) {
    clearTimeout(timeoutId);
    console.warn("NASA POWER fetch failed, using localized Indian regional fallback:", error);
    const fallback = getFallbackIrradiance(lat, lon);
    return {
      data: fallback.months,
      isFallback: true,
      source: `${fallback.regionName} (Climatology Fallback)`
    };
  }
}
