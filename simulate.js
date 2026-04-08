const axios = require('axios');

const simulate = async () => {
    console.log("Starting data simulation...");
    
    while (true) {
        const data = {
            temperature: (Math.random() * 30 + 30).toFixed(1), // 30–60
            vibration: (Math.random() * 5).toFixed(2),        // 0–5
            current: (Math.random() * 10 + 2).toFixed(1),      // 2–12
            distance: (Math.random() * 20 + 5).toFixed(1)      // 5–25
        };

        try {
            await axios.post('http://localhost:5001/api/data', data);
            console.log("Sent:", data);
        } catch (error) {
            console.error("Failed to send data (Server might be down)");
        }

        await new Promise(resolve => setTimeout(resolve, 2000));
    }
};

simulate();
