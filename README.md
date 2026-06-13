# WXN Minigames (Premium Collection)

Welcome to **wxn-minigames**, a premium, framework-agnostic collection of highly polished, cyber-styled minigames. These minigames are designed to easily replace boring progress bars for activities like robberies, hacking, hotwiring, and lockpicking in your server.

## Features
- **4 Unique Minigames**:
  - `Hacking`: Find the correct sequences in an ever-shifting cyber matrix.
  - `Lockpicking`: Circular reflex and timing mechanic (Needle & Safe Zone).
  - `Memory (Thermite)`: Memorize the glowing nodes and repeat the sequence (Grid).
  - `SkillCheck`: A dynamic, speed-multiplying horizontal slider.
- **Framework Agnostic**: Works perfectly on **Standalone**, **ESX**, and **QBCore**.
- **Highly Configurable**: Adjust speeds, lives, times, and grid sizes from `shared/config.lua`.
- **Beautiful UI**: Built with React, TailwindCSS, and smooth CSS animations (glowing effects, screen shake on failure).
- **Escrow Ready**: The core logic is protected, but the `config.lua` and UI (`nui/dist`) are left open so you can tweak the colors or settings to your liking!

## Installation
1. Extract the `wxn-minigames` folder into your `resources` folder.
2. Open your `server.cfg` and add `ensure wxn-minigames`.
3. Configure your difficulties in `shared/config.lua`.

*(Note for Devs: If you want to edit the React UI, navigate to `nui` and run `npm install` and `npm run dev`.)*

## Usage (For Developers)
You can trigger any minigame from any client-side script using the provided Exports. 

### Export Syntax
The minigames will return `true` if the player won, and `false` if they failed/ran out of time.

```lua
-- 1. Hacking (Arguments: 'easy', 'medium', 'hard')
local success = exports['wxn-minigames']:StartHacking('hard')
if success then
    print("Hacked the system!")
else
    print("Access Denied!")
end

-- 2. Lockpicking
local success = exports['wxn-minigames']:StartLockpick('medium')
if success then
    print("Door unlocked!")
end

-- 3. Memory (Thermite / Vaults)
local success = exports['wxn-minigames']:StartMemory('hard')
if success then
    print("Vault charge planted!")
end

-- 4. SkillCheck (Hotwiring / Reflex)
local success = exports['wxn-minigames']:StartSkillCheck('easy')
if success then
    print("Car started!")
end
```

## Support
For support, bug reports, or custom requests, please join our Discord or contact us through Tebex.

*Created with ❤️ by wxn studio.*
