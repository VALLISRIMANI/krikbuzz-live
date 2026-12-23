const { simulateNextBall } = require("./cricketService");

const pool = require("../config/db");

const simulations = new Map();

function startSimulation(matchId, io) {

    if (simulations.has(matchId)) {
        return {
            success: false,
            message: "Simulation is already running"
        };
    }

    let isProcessing = false;

    const timer = setInterval(async () => {

        if (isProcessing) return;

        isProcessing = true;

        try {
            const result = await simulateNextBall(matchId);

            const room = `match:${matchId}`;

            // Broadcast only after the database transaction commits.
            io.to(room).emit("new_ball", result.ball);

            io.to(room).emit("score_update", {
                matchId,
                innings: result.innings,
                score: result.score,
                matchCompleted: result.matchCompleted
            });

            if (result.matchCompleted) {
                stopSimulation(matchId, io);
            }

        } catch (error) {

            console.error("Simulation error:", error.message);

            // Stop if the match cannot continue.
            if (
                error.message === "Match not found" ||
                error.message === "Match is not live" ||
                error.message === "Active innings not found"
            ) {
                stopSimulation(matchId, io);
            }

        } finally {
            isProcessing = false;
        }

    }, 3000);

    simulations.set(matchId, timer);

    io.to(`match:${matchId}`).emit("simulation_started", {
        matchId
    });

    return {
        success: true,
        message: "Simulation started"
    };
}

function stopSimulation(matchId, io) {

    const timer = simulations.get(matchId);

    if (!timer) {
        return {
            success: false,
            message: "Simulation is not running"
        };
    }

    clearInterval(timer);
    simulations.delete(matchId);

    io.to(`match:${matchId}`).emit("simulation_stopped", {
        matchId
    });

    return {
        success: true,
        message: "Simulation stopped"
    };
}

module.exports = {
    startSimulation,
    stopSimulation
};