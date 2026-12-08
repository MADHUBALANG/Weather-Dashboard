async function getWeather() {
    const city = document.getElementById("cityInput").value.trim();
    const display = document.getElementById("weatherDisplay");

    if (!city) {
        alert("Please enter a city name");
        return;
    }

    display.textContent = "Loading weather...";

    try {
        // Find city coordinates
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Location service unavailable");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found");
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // Fetch current weather
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather");
        }

        const weatherData = await weatherResponse.json();
        const weather = weatherData.current;

        display.innerHTML = `
            <h2 id="locationName"></h2>
            <p><strong>Temperature:</strong> ${weather.temperature_2m} °C</p>
            <p><strong>Condition:</strong> ${getWeatherCondition(weather.weather_code)}</p>
            <p><strong>Humidity:</strong> ${weather.relative_humidity_2m}%</p>
            <p><strong>Wind Speed:</strong> ${weather.wind_speed_10m} km/h</p>
            <small>Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></small>
        `;

        document.getElementById("locationName").textContent =
            `${name}, ${country}`;

    } catch (error) {
        display.textContent = "Error: " + error.message;
    }
}

// Convert weather codes into readable conditions
function getWeatherCondition(code) {
    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67].includes(code)) return "Rain";
    if ([71, 73, 75, 77].includes(code)) return "Snow";
    if ([80, 81, 82].includes(code)) return "Rain Showers";
    if ([85, 86].includes(code)) return "Snow Showers";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";

    return "Unknown";
}