import {
  AirQualityResponse,
  CoordinatesResponse,
  CurrentWeatherResponse,
  ForecastResponse,
} from "./types.js";

const BASE_URL = "https://api.openweathermap.org/data/2.5";

function getApiKey(): string {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENWEATHER_API_KEY in environment variables.");
  }

  return apiKey;
}

export async function getCurrentWeatherByCity(
  city: string
): Promise<CurrentWeatherResponse> {
  const apiKey = getApiKey();

  const url =
    `${BASE_URL}/weather` +
    `?q=${encodeURIComponent(city)}` +
    `&appid=${apiKey}` +
    `&units=metric`;

  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`City "${city}" was not found.`);
    }

    throw new Error(`Weather API request failed with status ${response.status}.`);
  }

  const data = (await response.json()) as CurrentWeatherResponse;

  return data;
}

export async function getForecastByCity(
  city: string
): Promise<ForecastResponse> {
  const apiKey = getApiKey();

  const url =
    `${BASE_URL}/forecast` +
    `?q=${encodeURIComponent(city)}` +
    `&appid=${apiKey}` +
    `&units=metric`;

  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`City "${city}" was not found.`);
    }

    throw new Error(`Forecast API request failed with status ${response.status}.`);
  }

  const data = (await response.json()) as ForecastResponse;

  return data;
}

async function getCoordinatesByCity(
  city: string
): Promise<CoordinatesResponse> {
  const apiKey = getApiKey();

  const url =
    `${BASE_URL}/weather` +
    `?q=${encodeURIComponent(city)}` +
    `&appid=${apiKey}` +
    `&units=metric`;

  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`City "${city}" was not found.`);
    }

    throw new Error(
      `Coordinates request failed with status ${response.status}.`
    );
  }

  const data = (await response.json()) as CoordinatesResponse;

  return data;
}

export async function getAirQualityByCity(
  city: string
): Promise<AirQualityResponse> {
  const apiKey = getApiKey();
  const locationData = await getCoordinatesByCity(city);

  const lat = locationData.coord.lat;
  const lon = locationData.coord.lon;

  const url =
    `${BASE_URL}/air_pollution` +
    `?lat=${lat}` +
    `&lon=${lon}` +
    `&appid=${apiKey}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Air quality API request failed with status ${response.status}.`
    );
  }

  const data = (await response.json()) as AirQualityResponse;

  return data;
}