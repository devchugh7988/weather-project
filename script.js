async function getWeather() {
    let city = document.getElementById("city").value;

    let apiKey = "fd13caa6f58e01beec69553355aebc0c";

    let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    let response = await fetch(url);
    let data = await response.json();

    if (data.cod === "404") {
        document.getElementById("result").innerHTML = "City not found ❌";
        return;
    }

    let temp = data.main.temp;
    let weather = data.weather[0].main;

    document.getElementById("result").innerHTML = `
        <h3>${city}</h3>
        <p>Temperature: ${temp} °C</p>
        <p>Condition: ${weather}</p>
    `;
}