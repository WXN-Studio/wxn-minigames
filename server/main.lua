-- Server side main logic
local activeMinigames = {} -- Tracks who is playing what for anti-cheat

-- Callback from client when they request to start a game
RegisterNetEvent('wxn-minigames:server:requestGame', function(gameType, difficulty)
    local src = source
    if Config.Minigames[gameType] and Config.Minigames[gameType].enabled then
        local diff = difficulty or Config.Minigames[gameType].defaultDifficulty
        -- Generate a unique token for this session
        local token = tostring(math.random(100000, 999999))
        activeMinigames[src] = { type = gameType, token = token, startTime = os.time(), difficulty = diff }
        TriggerClientEvent('wxn-minigames:client:startGame', src, gameType, diff, token)
        DebugLog("Player " .. src .. " started " .. gameType .. " with token " .. token)
    else
        DebugLog("Player " .. src .. " requested disabled or invalid game: " .. tostring(gameType))
    end
end)

-- Validation callback
RegisterNetEvent('wxn-minigames:server:validateResult', function(gameType, token, result)
    local src = source
    local session = activeMinigames[src]

    if session and session.type == gameType and session.token == token then
        -- Validate the result
        DebugLog("Player " .. src .. " finished " .. gameType .. " with result: " .. tostring(result))
        -- Emit event for other resources to catch
        TriggerEvent('wxn-minigames:server:onGameFinish', src, gameType, result)
        TriggerClientEvent('wxn-minigames:client:onGameFinish', src, gameType, result)
        activeMinigames[src] = nil -- clear session
    else
        -- Potential exploit attempt
        DebugLog("WARNING: Player " .. src .. " failed validation for " .. gameType .. ". Possible exploit.")
    end
end)
