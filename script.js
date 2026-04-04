const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("search-button");
const statusNode = document.getElementById("status");
const resultNode = document.getElementById("result");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await getWeather();
});

async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        setStatus("Please enter a city name.");
        hideResult();
        return;
    }

    setLoading(true);

    try {
        const geo = await fetchCoordinates(city);
        const weather = await fetchWeather(geo.latitude, geo.longitude);

        const normalizedData = {
            name: geo.name,
            sys: { country: geo.country_code || "" },
            weather: [{ main: mapWeatherCode(weather.weather_code) }],
            main: {
                temp: weather.temperature_2m,
                feels_like: weather.apparent_temperature,
                humidity: weather.relative_humidity_2m
            },
            wind: { speed: weather.wind_speed_10m / 3.6 }
        };

        renderWeather(normalizedData);
        setStatus(`Updated weather for ${normalizedData.name}.`);
    } catch (error) {
        const message = error?.message || "Unable to fetch weather data.";
        if (message.toLowerCase().includes("not found")) {
            setStatus("City not found. Try another search.");
        } else {
            setStatus(message);
        }
        hideResult();
    } finally {
        setLoading(false);
    }
}

async function fetchCoordinates(city) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const response = await fetch(geoUrl);

    if (!response.ok) {
        throw new Error("Could not resolve city location.");
    }

    const data = await response.json();
    const first = data?.results?.[0];

    if (!first) {
        throw new Error("City not found.");
    }

    return first;
}

async function fetchWeather(latitude, longitude) {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
    const response = await fetch(weatherUrl);

    if (!response.ok) {
        throw new Error("Unable to fetch weather from provider.");
    }

    const data = await response.json();

    if (!data?.current) {
        throw new Error("Weather data is unavailable right now.");
    }

    return data.current;
}

function mapWeatherCode(code) {
    if (code === 0) return "Clear";
    if ([1, 2, 3].includes(code)) return "Cloudy";
    if ([45, 48].includes(code)) return "Fog";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";
    return "Unknown";
}

function renderWeather(data) {
    const temp = Math.round(data.main.temp);
    const condition = data.weather[0].main;
    const feelsLike = Math.round(data.main.feels_like);
    const humidity = data.main.humidity;
    const wind = Math.round(data.wind.speed * 3.6);

    resultNode.innerHTML = `
        <h2>${data.name}${data.sys.country ? `, ${data.sys.country}` : ""}</h2>
        <p class="condition">${condition}</p>
        <p class="temperature">${temp} C</p>
        <div class="meta">
            <p>Feels like: <strong>${feelsLike} C</strong></p>
            <p>Humidity: <strong>${humidity}%</strong></p>
            <p>Wind: <strong>${wind} km/h</strong></p>
        </div>
    `;
    resultNode.classList.remove("hidden");
}

function setLoading(isLoading) {
    cityInput.disabled = isLoading;
    searchButton.disabled = isLoading;
    setStatus(isLoading ? "Fetching latest weather..." : "");
}

function hideResult() {
    resultNode.classList.add("hidden");
    resultNode.innerHTML = "";
}

function setStatus(message) {
    statusNode.textContent = message;
}
