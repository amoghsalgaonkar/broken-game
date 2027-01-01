namespace SpriteKind {
    export const SunMonster = SpriteKind.create()
    export const ShadowMonster = SpriteKind.create()
    export const SunGem = SpriteKind.create()
    export const ShadowGem = SpriteKind.create()
}

// Dimension & AI Auto-Play State
let inShadowRealm = false
let aiMode = false
let wave = 1

// Start in Bright Day Realm with 5 Hearts & Visible Score
scene.setBackgroundColor(5)
info.setLife(5)
info.setScore(0)
info.changeScoreBy(1)
info.changeScoreBy(-1)

// Player Phase-Walker Sprites
let dayHeroImg = img`
    . . . . 4 4 4 4 4 4 . . . .
    . . . 4 5 5 5 5 5 5 4 . . .
    . . 4 5 1 1 5 5 1 1 5 4 . .
    . . 4 5 5 5 5 5 5 5 5 4 . .
    . . . 4 4 4 4 4 4 4 4 . . .
    . 5 5 4 4 1 1 1 1 4 4 5 5 .
    5 4 4 4 1 5 5 5 5 1 4 4 4 5
    5 4 . 4 1 5 5 5 5 1 4 . 4 5
    . . . 4 4 4 4 4 4 4 4 . . .
    . . . 5 5 . . . . 5 5 . . .
    . . . 4 4 . . . . 4 4 . . .
`

let shadowHeroImg = img`
    . . . . a a a a a a . . . .
    . . . a 9 9 9 9 9 9 a . . .
    . . a 9 1 1 9 9 1 1 9 a . .
    . . a 9 9 9 9 9 9 9 9 a . .
    . . . a a a a a a a a . . .
    . 9 9 a a 1 1 1 1 a a 9 9 .
    9 a a a 1 9 9 9 9 1 a a a 9
    9 a . a 1 9 9 9 9 1 a . a 9
    . . . a a a a a a a a . . .
    . . . 9 9 . . . . 9 9 . . .
    . . . a a . . . . a a . . .
`

let sunSolidImg = img`
    . . 2 2 2 2 2 2 . .
    . 2 4 4 4 4 4 4 2 .
    2 4 1 1 4 4 1 1 4 2
    2 4 4 4 4 4 4 4 4 2
    2 4 2 2 2 2 2 2 4 2
    . 2 4 2 4 4 2 4 2 .
    . . 2 2 . . 2 2 . .
`

let sunGhostImg = img`
    . . 4 . 4 . 4 . . .
    . 4 . . . . . 4 . .
    4 . 1 . . . 1 . 4 .
    . . . . . . . . . .
    4 . 4 . 4 . 4 . 4 .
    . 4 . . . . . 4 . .
    . . . . . . . . . .
`

let shadowSolidImg = img`
    . . a a a a a a . .
    . a 9 9 9 9 9 9 a .
    a 9 1 1 9 9 1 1 9 a
    a 9 9 9 9 9 9 9 9 a
    a 9 a a a a a a 9 a
    . a 9 a 9 9 a 9 a .
    . . a a . . a a . .
`

let shadowGhostImg = img`
    . . 9 . 9 . 9 . . .
    . 9 . . . . . 9 . .
    9 . 1 . . . 1 . 9 .
    . . . . . . . . . .
    9 . 9 . 9 . 9 . 9 .
    . 9 . . . . . 9 . .
    . . . . . . . . . .
`

let sunGemImg = img`
    . . 4 4 . .
    . 4 5 5 4 .
    4 5 1 1 5 4
    . 4 5 5 4 .
    . . 4 4 . .
`

let shadowGemImg = img`
    . . 9 9 . .
    . 9 1 1 9 .
    9 1 a a 1 9
    . 9 1 1 9 .
    . . 9 9 . .
`

let hero = sprites.create(dayHeroImg, SpriteKind.Player)
controller.moveSprite(hero, 105, 105)
hero.setStayInScreen(true)
hero.z = 10
hero.sayText("A:SHIFT  MENU:AI DEMO", 2200)

function updateDimensionVisuals() {
    scene.setBackgroundColor(inShadowRealm ? 15 : 5)
    hero.setImage(inShadowRealm ? shadowHeroImg : dayHeroImg)

    for (let sm of sprites.allOfKind(SpriteKind.SunMonster)) {
        sm.setImage(inShadowRealm ? sunGhostImg : sunSolidImg)
    }
    for (let shm of sprites.allOfKind(SpriteKind.ShadowMonster)) {
        shm.setImage(inShadowRealm ? shadowSolidImg : shadowGhostImg)
    }
}

function spawnGemPair() {
    let g1 = sprites.create(sunGemImg, SpriteKind.SunGem)
    g1.setPosition(randint(16, 144), randint(16, 104))
    g1.z = 4

    let g2 = sprites.create(shadowGemImg, SpriteKind.ShadowGem)
    g2.setPosition(randint(16, 144), randint(16, 104))
    g2.z = 4
}

function checkWinCondition() {
    if (info.score() >= 1000) {
        music.powerUp.play()
        game.splash(aiMode ? "AI BOT WON! 1,000 PTS!" : "YOU WON! 1,000 PTS!", "SHADOW RIFT SEALED!")
        game.over(true)
    }
}

spawnGemPair()
updateDimensionVisuals()

function switchDimension() {
    inShadowRealm = !inShadowRealm
    music.pewPew.play()
    hero.startEffect(effects.rings, 200)
    updateDimensionVisuals()

    let blasted = 0
    if (!inShadowRealm) {
        for (let sm of sprites.allOfKind(SpriteKind.SunMonster)) {
            if (hero.overlapsWith(sm)) {
                sm.destroy(effects.disintegrate, 250)
                blasted += 1
            }
        }
    } else {
        for (let shm of sprites.allOfKind(SpriteKind.ShadowMonster)) {
            if (hero.overlapsWith(shm)) {
                shm.destroy(effects.disintegrate, 250)
                blasted += 1
            }
        }
    }

    if (blasted > 0) {
        let pts = blasted * 60
        info.changeScoreBy(pts)
        scene.cameraShake(4, 180)
        music.bigCrash.play()
        hero.sayText("REALM BLAST! +" + pts, 800)
        if (info.life() < 5) {
            info.changeLifeBy(1)
        }
        checkWinCondition()
    }
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!aiMode) switchDimension()
})
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!aiMode) switchDimension()
})

// Menu Button: Toggle AI Auto-Play Bot ON/OFF
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    aiMode = !aiMode
    if (aiMode) {
        controller.moveSprite(hero, 0, 0)
        hero.sayText("AI BOT PLAYING!", 1200)
    } else {
        hero.setVelocity(0, 0)
        controller.moveSprite(hero, 105, 105)
        hero.sayText("YOUR TURN!", 1200)
    }
})

// AI Auto-Play Brain: Steers to Gems, Dodges Threats & Triggers Realm-Blasts
game.onUpdateInterval(120, function () {
    if (!aiMode) return

    // 1. Trigger Realm-Blast if overlapping a ghost in the other realm
    if (!inShadowRealm) {
        for (let shm of sprites.allOfKind(SpriteKind.ShadowMonster)) {
            if (hero.overlapsWith(shm)) {
                switchDimension()
                return
            }
        }
        // Phase-shift to Shadow Realm if a solid Sun Monster gets too close
        for (let sm of sprites.allOfKind(SpriteKind.SunMonster)) {
            let dx = hero.x - sm.x
            let dy = hero.y - sm.y
            if (dx * dx + dy * dy < 320) {
                switchDimension()
                return
            }
        }
    } else {
        for (let sm of sprites.allOfKind(SpriteKind.SunMonster)) {
            if (hero.overlapsWith(sm)) {
                switchDimension()
                return
            }
        }
        for (let shm of sprites.allOfKind(SpriteKind.ShadowMonster)) {
            let dx = hero.x - shm.x
            let dy = hero.y - shm.y
            if (dx * dx + dy * dy < 320) {
                switchDimension()
                return
            }
        }
    }

    // 2. Steer toward an active gem in the current realm (or switch realm for remaining gem)
    let targetGem: Sprite = null
    let sunGems = sprites.allOfKind(SpriteKind.SunGem)
    let shadowGems = sprites.allOfKind(SpriteKind.ShadowGem)

    if (!inShadowRealm && sunGems.length > 0) {
        targetGem = sunGems[0]
    } else if (inShadowRealm && shadowGems.length > 0) {
        targetGem = shadowGems[0]
    } else if (sunGems.length > 0 || shadowGems.length > 0) {
        switchDimension()
        return
    }

    if (targetGem != null) {
        let gx = targetGem.x - hero.x
        let gy = targetGem.y - hero.y
        let dist = Math.max(1, Math.sqrt(gx * gx + gy * gy))
        hero.vx = (gx / dist) * 105
        hero.vy = (gy / dist) * 105
    }
})

// Spawn Sun & Shadow Monsters periodically
game.onUpdateInterval(2600, function () {
    wave += 1
    let isSun = Math.percentChance(50)
    let mob = sprites.create(isSun ? sunSolidImg : shadowSolidImg, isSun ? SpriteKind.SunMonster : SpriteKind.ShadowMonster)
    mob.setPosition(randint(0, 1) == 0 ? 8 : 152, randint(12, 108))
    mob.follow(hero, Math.min(60, 32 + wave * 2))
    mob.z = 6
    updateDimensionVisuals()
})

// Collect Sun Gems
sprites.onOverlap(SpriteKind.Player, SpriteKind.SunGem, function (p, gem) {
    if (!inShadowRealm) {
        gem.destroy(effects.confetti, 200)
        music.baDing.play()
        info.changeScoreBy(35)
        checkWinCondition()
        if (sprites.allOfKind(SpriteKind.SunGem).length == 0 && sprites.allOfKind(SpriteKind.ShadowGem).length == 0) {
            spawnGemPair()
        }
    }
})

// Collect Shadow Gems
sprites.onOverlap(SpriteKind.Player, SpriteKind.ShadowGem, function (p, gem) {
    if (inShadowRealm) {
        gem.destroy(effects.confetti, 200)
        music.baDing.play()
        info.changeScoreBy(35)
        checkWinCondition()
        if (sprites.allOfKind(SpriteKind.SunGem).length == 0 && sprites.allOfKind(SpriteKind.ShadowGem).length == 0) {
            spawnGemPair()
        }
    }
})

// Monster Collisions
sprites.onOverlap(SpriteKind.Player, SpriteKind.SunMonster, function (p, mob) {
    if (!inShadowRealm) {
        mob.destroy(effects.fire, 200)
        scene.cameraShake(4, 200)
        music.zapped.play()
        info.changeLifeBy(-1)
        hero.sayText("PRESS A TO PHASE!", 800)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.ShadowMonster, function (p, mob) {
    if (inShadowRealm) {
        mob.destroy(effects.fire, 200)
        scene.cameraShake(4, 200)
        music.zapped.play()
        info.changeLifeBy(-1)
        hero.sayText("PRESS A TO PHASE!", 800)
    }
})
