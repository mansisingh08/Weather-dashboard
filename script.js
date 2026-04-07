let apiKey = "5e82f7ebc7571b9d9ee3961cabd33935";

function showLoader(show) {
    document.getElementById("loader").classList.toggle("hidden", !show);
}

async function getWeather(cityInput = null) {
    let city = cityInput || document.getElementById("city").value;

    if (!city) return;

    showLoader(true);

    let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        let res = await fetch(url);
        let data = await res.json();

        if (data.cod != 200) {
            document.getElementById("result").innerHTML = "City not found!";
            showLoader(false);
            return;
        }

        updateUI(data);
        saveHistory(city);

    } catch {
        document.getElementById("result").innerHTML = "Error!";
    }

    showLoader(false);
}

function updateUI(data) {
    let weather = data.weather[0].main.toLowerCase();

    document.body.className = ""; // reset
   if (weather.includes("cloud")) document.body.classList.add("cloudy");
   else if (weather.includes("rain")) document.body.classList.add("rainy");
   else if (weather.includes("mist") || weather.includes("haze"))
    document.body.classList.add("cloudy");
   else document.body.classList.add("sunny");

    let output = `
        <h2>${data.name}</h2>
        <img src="http://openweathermap.org/img/w/${data.weather[0].icon}.png">
        <p>🌡️ ${data.main.temp} °C</p>
        <p>☁️ ${data.weather[0].main}</p>
        <p>💧 ${data.main.humidity}%</p>
    `;

    let result = document.getElementById("result");
result.style.opacity = 0;
setTimeout(() => {
    result.innerHTML = output;
    result.style.opacity = 1;
}, 200);
}

function toggleTheme() {
    document.body.classList.toggle("dark");
}

function saveHistory(city) {
    let history = JSON.parse(localStorage.getItem("history")) || [];

    history.unshift(city);
    history = [...new Set(history)].slice(0, 5);

    localStorage.setItem("history", JSON.stringify(history));
    displayHistory();
}

function displayHistory() {
    let history = JSON.parse(localStorage.getItem("history")) || [];
    let list = document.getElementById("history");

    list.innerHTML = "";
    history.forEach(city => {
        let li = document.createElement("li");
        li.innerText = city;
        li.onclick = () => getWeather(city);
        list.appendChild(li);
    });
}

function getLocationWeather() {
    navigator.geolocation.getCurrentPosition(async pos => {
        let { latitude, longitude } = pos.coords;

        let url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

        showLoader(true);

        let res = await fetch(url);
        let data = await res.json();

        updateUI(data);
        showLoader(false);
    });
}

// load history on start
displayHistory();