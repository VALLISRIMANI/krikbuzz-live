const {
    startSimulation,
    stopSimulation
} = require("../services/simulationManager");

function startMatchSimulation(req, res) {

    const io = req.app.get("io");
    const { matchId } = req.params;

    const result = startSimulation(matchId, io);

    if (!result.success) {
        return res.status(409).json(result);
    }

    res.status(200).json(result);
}

function stopMatchSimulation(req, res) {

    const io = req.app.get("io");
    const { matchId } = req.params;

    const result = stopSimulation(matchId, io);

    if (!result.success) {
        return res.status(409).json(result);
    }

    res.status(200).json(result);
}

module.exports = {
    startMatchSimulation,
    stopMatchSimulation
};