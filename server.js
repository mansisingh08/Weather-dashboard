
require("dotenv").config();

const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

app.get("/api/weather", async (req, res) => {
    try {
        const { city, lat, lon } = req.query;
        const apiKey = process.env.OPENWEATHER_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "API key is not configured."
            });
        }

        const params = new URLSearchParams({
            appid: apiKey,
            units: "metric"
        });

        if (city) {
            params.set("q", city);
        } else if (lat !== undefined && lon !== undefined) {
            params.set("lat", lat);
            params.set("lon", lon);
        } else {
            return res.status(400).json({
                error: "Provide a city or coordinates."
            });
        }

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?${params}`
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.message || "Weather request failed."
            });
        }

        res.json(data);
    } catch (error) {
        console.error("Weather request failed:", error.message);
        res.status(500).json({
            error: "Unable to retrieve weather."
        });
    }
});

app.listen(PORT, () => {
    console.log(`Weather Dashboard running at http://localhost:${PORT}`);
});
