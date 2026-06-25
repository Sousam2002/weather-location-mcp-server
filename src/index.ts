import dotenv from "dotenv";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  getAirQualityByCity,
  getCurrentWeatherByCity,
  getForecastByCity,
} from "./weatherApi.js";

dotenv.config();

const apiKey = process.env.OPENWEATHER_API_KEY;

if (!apiKey) {
  throw new Error(
    "Missing OPENWEATHER_API_KEY. Add it to your .env file before starting the server."
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error occurred.";
}

function getAqiLabel(aqi: number): string {
  if (aqi === 1) {
    return "Good";
  }

  if (aqi === 2) {
    return "Fair";
  }

  if (aqi === 3) {
    return "Moderate";
  }

  if (aqi === 4) {
    return "Poor";
  }

  if (aqi === 5) {
    return "Very Poor";
  }

  return "Unknown";
}

const server = new McpServer({
  name: "weather-location-server",
  version: "1.0.0",
});

server.registerTool(
  "getCurrentWeather",
  {
    title: "Get Current Weather",
    description: "Get the current weather for a city",
    inputSchema: {
      city: z.string().min(1).describe("The city name"),
    },
  },
  async ({ city }) => {
    try {
      const weatherData = await getCurrentWeatherByCity(city);

      const weatherInfo = weatherData.weather[0];
      const sunriseTime = new Date(
        weatherData.sys.sunrise * 1000
      ).toLocaleTimeString();
      const sunsetTime = new Date(
        weatherData.sys.sunset * 1000
      ).toLocaleTimeString();

      return {
        content: [
          {
            type: "text",
            text:
              `Weather in ${weatherData.name}, ${weatherData.sys.country}:\n` +
              `Condition: ${weatherInfo.main} (${weatherInfo.description})\n` +
              `Temperature: ${weatherData.main.temp}°C\n` +
              `Feels like: ${weatherData.main.feels_like}°C\n` +
              `Humidity: ${weatherData.main.humidity}%\n` +
              `Sunrise: ${sunriseTime}\n` +
              `Sunset: ${sunsetTime}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to get weather data: ${getErrorMessage(error)}`,
          },
        ],
      };
    }
  }
);

server.registerTool(
  "getForecast",
  {
    title: "Get Forecast",
    description: "Get a weather forecast for a city",
    inputSchema: {
      city: z.string().min(1).describe("The city name"),
    },
  },
  async ({ city }) => {
    try {
      const forecastData = await getForecastByCity(city);

      const forecastLines = forecastData.list.slice(0, 5).map((item) => {
        const weatherInfo = item.weather[0];

        return (
          `${item.dt_txt}: ` +
          `${item.main.temp}°C, ` +
          `${weatherInfo.main} (${weatherInfo.description})`
        );
      });

      return {
        content: [
          {
            type: "text",
            text:
              `Forecast for ${forecastData.city.name}, ${forecastData.city.country}:\n` +
              forecastLines.join("\n"),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to get forecast data: ${getErrorMessage(error)}`,
          },
        ],
      };
    }
  }
);

server.registerTool(
  "getAirQuality",
  {
    title: "Get Air Quality",
    description: "Get air quality information for a city",
    inputSchema: {
      city: z.string().min(1).describe("The city name"),
    },
  },
  async ({ city }) => {
    try {
      const airQualityData = await getAirQualityByCity(city);
      const airData = airQualityData.list[0];
      const aqiLabel = getAqiLabel(airData.main.aqi);

      return {
        content: [
          {
            type: "text",
            text:
              `Air quality for ${city}:\n` +
              `AQI: ${airData.main.aqi} (${aqiLabel})\n` +
              `CO: ${airData.components.co}\n` +
              `NO2: ${airData.components.no2}\n` +
              `O3: ${airData.components.o3}\n` +
              `PM2.5: ${airData.components.pm2_5}\n` +
              `PM10: ${airData.components.pm10}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to get air quality data: ${getErrorMessage(error)}`,
          },
        ],
      };
    }
  }
);

const transport = new StdioServerTransport();

await server.connect(transport);