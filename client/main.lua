local isMinigameActive = false
local currentPromise = nil
local currentSessionToken = nil

-- The Main Export to Start a Minigame
-- usage: exports['wxn-minigames']:StartMinigame('Hacking', 'medium')
local function StartMinigame(gameType, difficulty)
    if isMinigameActive then
        DebugLog("A minigame is already active.")
        return false
    end

    local p = promise.new()
    currentPromise = p

    TriggerServerEvent('wxn-minigames:server:requestGame', gameType, difficulty)

    -- Wait for server response via client event or timeout
    SetTimeout(5000, function()
        if not isMinigameActive and currentPromise then
            currentPromise:resolve(false)
            currentPromise = nil
            DebugLog("Minigame request timed out.")
        end
    end)

    -- Wait for the game to complete
    local result = Citizen.Await(p)
    return result
end

exports('StartMinigame', StartMinigame)

-- Legacy specific exports for convenience
exports('StartHacking', function(difficulty) return StartMinigame('Hacking', difficulty) end)
exports('StartLockpick', function(difficulty) return StartMinigame('Lockpicking', difficulty) end)
exports('StartSkillCheck', function(difficulty) return StartMinigame('SkillCheck', difficulty) end)
exports('StartMemory', function(difficulty) return StartMinigame('Memory', difficulty) end)


RegisterNetEvent('wxn-minigames:client:startGame', function(gameType, difficulty, token)
    if isMinigameActive then return end

    isMinigameActive = true
    currentSessionToken = token

    -- Get Settings
    local baseSettings = Config.Minigames[gameType]
    local settings = baseSettings.difficulties and baseSettings.difficulties[difficulty] or baseSettings
    
    -- Send to NUI
    SendNUIMessage({
        action = "START_MINIGAME",
        data = {
            gameType = gameType,
            settings = settings,
            token = token
        }
    })

    SetUIFocus(true, true)
    DebugLog("Minigame UI Opened: " .. gameType)
end)

-- NUI Callback from UI when game finishes
RegisterNUICallback('gameFinished', function(data, cb)
    SetUIFocus(false, false)
    isMinigameActive = false
    
    SendNUIMessage({
        action = "HIDE_UI"
    })
    
    local gameType = data.gameType
    local result = data.result
    local token = data.token

    -- Validate with Server
    TriggerServerEvent('wxn-minigames:server:validateResult', gameType, token, result)
    cb('ok')
end)

-- NUI Callback for closing UI (e.g. pressing ESC)
RegisterNUICallback('closeUI', function(data, cb)
    SetUIFocus(false, false)
    isMinigameActive = false
    
    local gameType = data.gameType
    local token = data.token

    TriggerServerEvent('wxn-minigames:server:validateResult', gameType, token, false)
    cb('ok')
end)


RegisterNetEvent('wxn-minigames:client:onGameFinish', function(gameType, result)
    if currentPromise then
        currentPromise:resolve(result)
        currentPromise = nil
    end
end)

-- Test commands
RegisterCommand('testhack', function(source, args)
    if Config.Debug then
        Citizen.CreateThread(function()
            local diff = args[1] or Config.Minigames.Hacking.defaultDifficulty
            local success = exports['wxn-minigames']:StartHacking(diff)
            print("Hack result (" .. tostring(diff) .. "): " .. tostring(success))
        end)
    end
end, false)

RegisterCommand('testlockpick', function(source, args)
    if Config.Debug then
        Citizen.CreateThread(function()
            local diff = args[1] or Config.Minigames.Lockpicking.defaultDifficulty
            local success = exports['wxn-minigames']:StartLockpick(diff)
            print("Lockpick result (" .. tostring(diff) .. "): " .. tostring(success))
        end)
    end
end, false)

RegisterCommand('testmemory', function(source, args)
    if Config.Debug then
        Citizen.CreateThread(function()
            local diff = args[1] or Config.Minigames.Memory.defaultDifficulty
            local success = exports['wxn-minigames']:StartMemory(diff)
            print("Memory result (" .. tostring(diff) .. "): " .. tostring(success))
        end)
    end
end, false)

RegisterCommand('testskillcheck', function(source, args)
    if Config.Debug then
        Citizen.CreateThread(function()
            local diff = args[1] or Config.Minigames.SkillCheck.defaultDifficulty
            local success = exports['wxn-minigames']:StartSkillCheck(diff)
            print("SkillCheck result (" .. tostring(diff) .. "): " .. tostring(success))
        end)
    end
end, false)
