// Convert "HH:MM" format to minutes since midnight
export function timeToMinutes(timeStr) {
    if (!timeStr)
        return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return (isNaN(hours) ? 0 : hours) * 60 + (isNaN(minutes) ? 0 : minutes);
}
// Convert minutes since midnight back to "HH:MM" format
export function minutesToTime(mins) {
    const positiveMins = (mins % 1440 + 1440) % 1440;
    const hours = Math.floor(positiveMins / 60);
    const minutes = Math.floor(positiveMins % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}
export function addMinutesToTime(timeStr, mins) {
    const currentMins = timeToMinutes(timeStr);
    return minutesToTime(currentMins + mins);
}
// Predict delays and expected arrival at a target station index
export function calculatePrediction(train, targetIndex) {
    const targetStation = train.stations[targetIndex];
    const currentStation = train.stations[train.currentStationIndex];
    if (!targetStation) {
        return {
            scheduledArrival: '--:--',
            expectedArrival: '--:--',
            totalDelayCalculated: 0,
            breakdown: { baseDelay: 0, weatherImpact: 0, congestionImpact: 0, signalDelay: 0, speedRecovery: 0 },
            explanation: 'Target station index not found.'
        };
    }
    const schArrivalStr = targetStation.scheduledArrival;
    // Case 1: Train has already reached or passed the target station
    if (targetIndex <= train.currentStationIndex) {
        // Expected is scheduled + what the actual base schedule delay in the system is
        const totalDelay = train.scheduleDelayMinutes;
        return {
            scheduledArrival: schArrivalStr,
            expectedArrival: addMinutesToTime(schArrivalStr, totalDelay),
            totalDelayCalculated: totalDelay,
            breakdown: {
                baseDelay: totalDelay,
                weatherImpact: 0,
                congestionImpact: 0,
                signalDelay: 0,
                speedRecovery: 0
            },
            explanation: `The ${train.type.toLowerCase()} has already arrived at/passed ${targetStation.name}. Current tracking is historical.`
        };
    }
    // Case 2: Target station is ahead of current location
    const distDiff = targetStation.distanceKm - currentStation.distanceKm;
    // Base scheduled travel time in minutes
    const scheDepCurrent = timeToMinutes(currentStation.scheduledDeparture);
    const scheArrTarget = timeToMinutes(targetStation.scheduledArrival);
    let schedTravelMinutes = scheArrTarget - scheDepCurrent;
    if (schedTravelMinutes < 0) {
        schedTravelMinutes += 1440; // overnight buffer
    }
    // Prediction Variables
    const baseDelay = train.scheduleDelayMinutes;
    let weatherImpact = 0;
    let congestionImpact = 0;
    let signalDelay = train.activeSignalsStopCount * 2.5; // each red count costs 2.5 mins
    let speedRecovery = 0;
    // 1. Weather Impact Calculation (dependent on distance and remaining scheduled time)
    switch (train.weather) {
        case 'Rainy':
            weatherImpact = Math.round(distDiff * 0.04 + 3); // ~4 mins per 100km + 3 mins flat
            break;
        case 'Foggy':
            weatherImpact = Math.round(distDiff * 0.09 + 8); // ~9 mins per 100km + 8 mins flat
            break;
        case 'Stormy':
            weatherImpact = Math.round(distDiff * 0.15 + 15); // ~15 mins per 100km + 15 mins flat
            break;
        case 'Clear':
        default:
            weatherImpact = 0;
    }
    // 2. Congestion Impact Calculation
    switch (train.congestion) {
        case 'Medium':
            congestionImpact = Math.round(distDiff * 0.01 + 1);
            break;
        case 'High':
            congestionImpact = Math.round(distDiff * 0.05 + 5);
            break;
        case 'Severe':
            congestionImpact = Math.round(distDiff * 0.12 + 12);
            break;
        case 'Low':
        default:
            congestionImpact = -Math.round(distDiff * 0.01 + 1); // clears slightly more quickly
    }
    // 3. Compensation and Speed Recovery:
    // Average standard speed for scheduled travel is ~70km/h for trains, ~45km/h for buses.
    const baselineSpeed = train.type === 'Train' ? 75 : 45;
    if (train.speedKmph > baselineSpeed) {
        // Travel speed improvement reduces delay
        const extraSpeed = train.speedKmph - baselineSpeed;
        // Theoretical save: distDiff / baseline - distDiff / actual
        const timeAtNormal = (distDiff / baselineSpeed) * 60;
        const timeAtActual = (distDiff / train.speedKmph) * 60;
        const saved = Math.round(timeAtNormal - timeAtActual);
        speedRecovery = -Math.max(0, saved);
    }
    else if (train.speedKmph < baselineSpeed && train.speedKmph > 0) {
        // Moving slower than baseline adds to travel time
        const slowerSpeed = baselineSpeed - train.speedKmph;
        const extraTime = Math.round((distDiff / train.speedKmph - distDiff / baselineSpeed) * 60);
        speedRecovery = Math.max(0, extraTime);
    }
    // Cap speedRecovery to make sense (can recover maximum 80% of current accumulated delay or travel time)
    if (speedRecovery < 0) {
        const recoveryCap = -Math.round((baseDelay + weatherImpact + congestionImpact) * 0.6);
        if (speedRecovery < recoveryCap) {
            speedRecovery = recoveryCap;
        }
    }
    // Calculate total predicted delay
    const totalDelayCalculated = Math.max(0, Math.round(baseDelay + weatherImpact + congestionImpact + signalDelay + speedRecovery));
    const expectedArrival = addMinutesToTime(schArrivalStr, totalDelayCalculated);
    let explanation = '';
    if (totalDelayCalculated === 0) {
        explanation = `The ${train.type.toLowerCase()} is predicted to arrive EXACTLY ON TIME at ${targetStation.name} under current conditions.`;
    }
    else {
        explanation = `The ${train.type.toLowerCase()} is estimated to reach ${targetStation.name} at ${expectedArrival} (${totalDelayCalculated}m delay) due to an initial ${baseDelay}m delay, adjusted for ${train.weather.toLowerCase()} conditions, ${train.congestion.toLowerCase()} rail traffic congestion, and a running speed of ${train.speedKmph} km/h.`;
    }
    return {
        scheduledArrival: schArrivalStr,
        expectedArrival,
        totalDelayCalculated,
        breakdown: {
            baseDelay,
            weatherImpact,
            congestionImpact,
            signalDelay,
            speedRecovery
        },
        explanation
    };
}
