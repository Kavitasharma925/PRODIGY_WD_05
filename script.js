// Get page elements
    const form = document.getElementById("searchForm");
    const cityInput = document.getElementById("cityInput");
    const locationButton = document.getElementById("locationButton");
    const statuss = document.getElementById("status");
    const weather = document.getElementById("weather");

    // Search when the user submits a city name
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const city = cityInput.value.trim();
      if (!city) return showError("Please enter a city name.");

      try {
        statuss.textContent = "Finding the city...";
        weather.style.display = "none";

        // Open-Meteo geocoding turns a city name into coordinates
        const placeResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const placeData = await placeResponse.json();

        if (!placeData.results || placeData.results.length === 0) {
          return showError("City not found. Try another name.");
        }

        const place = placeData.results[0];
        await getWeather(place.latitude, place.longitude, `${place.name}, ${place.country_code}`);
      } catch (error) {
        showError("Weather service is unavailable.");
      }
    });

    // Find weather using the user's GPS location
    locationButton.addEventListener("click", () => {
      if (!navigator.geolocation) {
        return showError("Location is not supported by this browser.");
      }

      statuss.textContent = "Getting your location...";
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          await getWeather(position.coords.latitude, position.coords.longitude, "Your Location");
        },
        () => showError("Location access was denied or unavailable."),
        { enableHighAccuracy: false, timeout: 10000 }
      );
    });

    // Request current weather from Open-Meteo (no API key needed)
    async function getWeather(latitude, longitude, locationName) {
      try {
        statuss.textContent = "Loading weather...";
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();

        const current = data.current;
        document.getElementById("cityName").textContent = locationName;
        document.getElementById("temperature").textContent = `${Math.round(current.temperature_2m)}°C`;
        document.getElementById("feelsLike").textContent = `${Math.round(current.apparent_temperature)}°C`;
        document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
        document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;

        statuss.textContent = "";
        weather.style.display = "block";
      } catch (error) {
        showError("Could not load the weather.");
      }
    }

    function showError(message) {
      statuss.textContent = message;
      weather.style.display = "none";
    }
  