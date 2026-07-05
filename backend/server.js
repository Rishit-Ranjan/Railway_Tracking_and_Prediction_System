import express from 'express';
import path from 'path';
import fs from 'fs';
import process from 'process';
import { createServer as createViteServer } from 'vite';
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'trains_db.json');
// Initial seed data
const initialTrains = [
    {
        id: 'tr-12301',
        number: '12301',
        name: 'Rajdhani Express',
        type: 'Train',
        currentStationIndex: 1, // Kanpur Central
        speedKmph: 95,
        lastUpdated: new Date().toISOString(),
        scheduleDelayMinutes: 20,
        weather: 'Clear',
        congestion: 'Medium',
        activeSignalsStopCount: 1,
        status: 'Running',
        stations: [
            { name: 'New Delhi (NDLS)', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '16:55', platform: '16' },
            { name: 'Kanpur Central (CNB)', distanceKm: 440, scheduledArrival: '21:35', scheduledDeparture: '21:40', platform: '5' },
            { name: 'Prayagraj Jn. (PRYJ)', distanceKm: 630, scheduledArrival: '23:55', scheduledDeparture: '23:57', platform: '6' },
            { name: 'Deen Dayal Up. (DDU)', distanceKm: 783, scheduledArrival: '01:50', scheduledDeparture: '02:00', platform: '2' },
            { name: 'Patna Junction (PNBE)', distanceKm: 990, scheduledArrival: '04:40', scheduledDeparture: '04:50', platform: '1' },
            { name: 'Howrah Junction (HWH)', distanceKm: 1450, scheduledArrival: '09:55', scheduledDeparture: '--:--', platform: '9' }
        ]
    },
    {
        id: 'tr-12002',
        number: '12002',
        name: 'Shatabdi Express',
        type: 'Train',
        currentStationIndex: 2, // Agra Cantt
        speedKmph: 105,
        lastUpdated: new Date().toISOString(),
        scheduleDelayMinutes: 5,
        weather: 'Foggy',
        congestion: 'Low',
        activeSignalsStopCount: 0,
        status: 'Running',
        stations: [
            { name: 'New Delhi (NDLS)', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '06:00', platform: '1' },
            { name: 'Mathura Junction (MTJ)', distanceKm: 141, scheduledArrival: '07:20', scheduledDeparture: '07:22', platform: '2' },
            { name: 'Agra Cantt (AGC)', distanceKm: 195, scheduledArrival: '07:50', scheduledDeparture: '07:55', platform: '1' },
            { name: 'Gwalior Jn. (GWL)', distanceKm: 313, scheduledArrival: '09:23', scheduledDeparture: '09:25', platform: '4' },
            { name: 'Jhansi Junction (VGLJ)', distanceKm: 411, scheduledArrival: '10:45', scheduledDeparture: '10:53', platform: '3' },
            { name: 'Bhopal Junction (BPL)', distanceKm: 703, scheduledArrival: '14:40', scheduledDeparture: '--:--', platform: '2' }
        ]
    },
    {
        id: 'tr-12952',
        number: '12952',
        name: 'Mumbai Rajdhani',
        type: 'Train',
        currentStationIndex: 0, // New Delhi
        speedKmph: 0,
        lastUpdated: new Date().toISOString(),
        scheduleDelayMinutes: 0,
        weather: 'Clear',
        congestion: 'Low',
        activeSignalsStopCount: 0,
        status: 'Scheduled',
        stations: [
            { name: 'New Delhi (NDLS)', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '16:55', platform: '3' },
            { name: 'Kota Junction (KOTA)', distanceKm: 465, scheduledArrival: '21:30', scheduledDeparture: '21:40', platform: '1' },
            { name: 'Ratlam Junction (RTM)', distanceKm: 731, scheduledArrival: '00:42', scheduledDeparture: '00:45', platform: '4' },
            { name: 'Vadodara Junction (BRC)', distanceKm: 992, scheduledArrival: '03:40', scheduledDeparture: '03:50', platform: '2' },
            { name: 'Surat (ST)', distanceKm: 1122, scheduledArrival: '05:13', scheduledDeparture: '05:18', platform: '1' },
            { name: 'Mumbai Central (MMCT)', distanceKm: 1386, scheduledArrival: '08:35', scheduledDeparture: '--:--', platform: '5' }
        ]
    },
    {
        id: 'bs-501',
        number: 'COACH-501',
        name: 'Deccan Express Shuttle',
        type: 'Bus',
        currentStationIndex: 1, // Lonavala
        speedKmph: 52,
        lastUpdated: new Date().toISOString(),
        scheduleDelayMinutes: 15,
        weather: 'Rainy',
        congestion: 'High',
        activeSignalsStopCount: 2,
        status: 'Running',
        stations: [
            { name: 'Pune Bus Station', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '07:00', platform: 'Bay 4' },
            { name: 'Lonavala Bypass', distanceKm: 65, scheduledArrival: '08:10', scheduledDeparture: '08:15', platform: 'Bay 1' },
            { name: 'Panvel Highway', distanceKm: 115, scheduledArrival: '09:20', scheduledDeparture: '09:25', platform: 'Bay 2' },
            { name: 'Vashi Highway', distanceKm: 140, scheduledArrival: '10:00', scheduledDeparture: '10:05', platform: 'Bay 3' },
            { name: 'Mumbai Dadar TT', distanceKm: 165, scheduledArrival: '10:45', scheduledDeparture: '--:--', platform: 'Bay B' }
        ]
    },
    {
        id: 'bs-202',
        number: 'LINE-202',
        name: 'Coastal Express Hopper',
        type: 'Bus',
        currentStationIndex: 0,
        speedKmph: 0,
        lastUpdated: new Date().toISOString(),
        scheduleDelayMinutes: 0,
        weather: 'Clear',
        congestion: 'Low',
        activeSignalsStopCount: 0,
        status: 'Scheduled',
        stations: [
            { name: 'Goa Kadamba Bus Stand', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '09:00', platform: 'Bay A' },
            { name: 'Mapusa Halt', distanceKm: 15, scheduledArrival: '09:30', scheduledDeparture: '09:35', platform: 'Halt 1' },
            { name: 'Sawantwadi Transit', distanceKm: 60, scheduledArrival: '10:50', scheduledDeparture: '10:55', platform: 'Bay 2' },
            { name: 'Kudal Road', distanceKm: 90, scheduledArrival: '11:45', scheduledDeparture: '11:50', platform: 'Halt 2' },
            { name: 'Ratnagiri Depo', distanceKm: 230, scheduledArrival: '14:30', scheduledDeparture: '--:--', platform: 'Bay 1' }
        ]
    }
];
// Load dataset from JSON
function loadDb() {
    try {
        if (!fs.existsSync(DB_FILE)) {
            saveDb(initialTrains);
            return initialTrains;
        }
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(data);
    }
    catch (err) {
        console.error('Error loading db file, running fallback', err);
        return initialTrains;
    }
}
// Save dataset to JSON
function saveDb(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    }
    catch (err) {
        console.error('Error saving db file', err);
    }
}
async function startServer() {
    const app = express();
    app.use(express.json());
    // Initialize DB immediately
    loadDb();
    // API Endpoint: Get all trains/buses
    app.get('/api/trains', (req, res) => {
        const trains = loadDb();
        res.json(trains);
    });
    // API Endpoint: Get single transit line
    app.get('/api/trains/:id', (req, res) => {
        const trains = loadDb();
        const train = trains.find(t => t.id === req.params.id);
        if (train) {
            res.json(train);
        }
        else {
            res.status(404).json({ error: 'Transit line not found' });
        }
    });
    // API Endpoint: Create a new transit line (Admin)
    app.post('/api/trains', (req, res) => {
        const trains = loadDb();
        const newTrain = req.body;
        if (!newTrain.number || !newTrain.name || !newTrain.stations || newTrain.stations.length < 2) {
            return res.status(400).json({ error: 'Invalid data. Transit must contain number, name, and at least 2 stations.' });
        }
        // Auto id if not provided
        newTrain.id = newTrain.id || `${newTrain.type === 'Bus' ? 'bs' : 'tr'}-${Date.now()}`;
        newTrain.lastUpdated = new Date().toISOString();
        trains.push(newTrain);
        saveDb(trains);
        res.status(210).json(newTrain);
    });
    // API Endpoint: Update transit metrics/running details (Admin)
    app.put('/api/trains/:id', (req, res) => {
        const trains = loadDb();
        const index = trains.findIndex(t => t.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ error: 'Transit line not found' });
        }
        const currentTrain = trains[index];
        const updateData = req.body;
        // Direct mutability safe-guard
        trains[index] = {
            ...currentTrain,
            ...updateData,
            lastUpdated: new Date().toISOString()
        };
        saveDb(trains);
        res.json(trains[index]);
    });
    // API Endpoint: Delete standard route (Admin)
    app.delete('/api/trains/:id', (req, res) => {
        let trains = loadDb();
        const exists = trains.some(t => t.id === req.params.id);
        if (!exists) {
            return res.status(404).json({ error: 'Transit line not found' });
        }
        trains = trains.filter(t => t.id !== req.params.id);
        saveDb(trains);
        res.json({ success: true, message: 'Deleted successfully' });
    });
    // API Endpoint: Reset simulation seeds to defaults (Admin)
    app.post('/api/trains/reset', (req, res) => {
        saveDb(initialTrains);
        res.json({ success: true, message: 'Database reset to default seeds!', trains: initialTrains });
    });
    // Serve static assets in production, otherwise hook Vite HMR
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    }
    else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`[Railway Server] listening on http://localhost:${PORT}`);
    });
}
startServer();
