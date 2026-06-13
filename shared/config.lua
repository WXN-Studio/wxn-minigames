Config = {}

-- Framework Settings
-- Options: "QBCore", "ESX", "Standalone"
Config.Framework = "Standalone"

Config.Debug = true -- Prints debug information to F8/Console

-- Minigame General Settings
Config.Minigames = {
    Hacking = {
        enabled = true,
        defaultDifficulty = "medium", -- "easy", "medium", "hard"
        difficulties = {
            easy = { timeLimit = 30, charsToFind = 4, matrixSize = 5, shuffleInterval = 0 },
            medium = { timeLimit = 20, charsToFind = 6, matrixSize = 6, shuffleInterval = 3000 }, -- Shuffles every 3s
            hard = { timeLimit = 15, charsToFind = 8, matrixSize = 8, shuffleInterval = 1500 }  -- Shuffles every 1.5s
        }
    },
    Lockpicking = {
        enabled = true,
        defaultDifficulty = "medium",
        difficulties = {
            easy = { timeLimit = 30, pinsToPick = 3, needleSpeed = 50, safeZoneSize = 45, maxMistakes = 3 },
            medium = { timeLimit = 20, pinsToPick = 4, needleSpeed = 80, safeZoneSize = 30, maxMistakes = 2 },
            hard = { timeLimit = 15, pinsToPick = 5, needleSpeed = 120, safeZoneSize = 20, maxMistakes = 1 }
        }
    },
    SkillCheck = {
        enabled = true,
        defaultDifficulty = "medium",
        difficulties = {
            easy = { requiredHits = 3, sliderSpeed = 200, safeZoneWidth = 20, maxMistakes = 3, speedMultiplier = 1.0 },
            medium = { requiredHits = 4, sliderSpeed = 350, safeZoneWidth = 15, maxMistakes = 2, speedMultiplier = 1.1 },
            hard = { requiredHits = 5, sliderSpeed = 500, safeZoneWidth = 10, maxMistakes = 1, speedMultiplier = 1.2 }
        }
    },
    Memory = {
        enabled = true,
        defaultDifficulty = "medium",
        difficulties = {
            easy = { gridSize = 5, blocksToRemember = 6, previewTime = 4000, timeLimit = 30, maxMistakes = 3 },
            medium = { gridSize = 6, blocksToRemember = 8, previewTime = 3000, timeLimit = 20, maxMistakes = 3 },
            hard = { gridSize = 7, blocksToRemember = 12, previewTime = 2000, timeLimit = 15, maxMistakes = 2 }
        }
    }
}
