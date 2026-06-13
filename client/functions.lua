-- Helper functions for client
function DebugLog(msg)
    if Config.Debug then
        print("[wxn-minigames-debug] " .. msg)
    end
end

function SetUIFocus(focus, cursor)
    SetNuiFocus(focus, cursor)
end
