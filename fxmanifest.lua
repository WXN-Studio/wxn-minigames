fx_version 'cerulean'
game 'gta5'

author 'wxn studio'
description 'Premium Framework-Agnostic Minigames'
version '1.0.0'

ui_page 'nui/dist/index.html'

shared_scripts {
    'shared/config.lua'
}

client_scripts {
    'client/functions.lua',
    'client/main.lua'
}

server_scripts {
    'server/functions.lua',
    'server/main.lua'
}

files {
    'nui/dist/**'
}

-- Tebex Escrow (leave config unencrypted)
escrow_ignore {
    'shared/config.lua',
    'nui/dist/**'
}
