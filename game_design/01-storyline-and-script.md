# 1 · Storyline & Script

The complete narrative of **Angry Spartan**, followed by the **verbatim script** of every
story card exactly as it appears in-game (source: `src/config/Story.ts`). The tale is a
Greek-myth / *God of War*-toned arc: the Spartan champion **Lykos**, sworn to the gods, is
betrayed and walks from the mortal war down through the field of the dead and up to Olympus to
take his vengeance.

The story is delivered entirely through **full-screen narrative cards** with a typewriter
reveal (42 characters/second; press Enter to reveal-all, then Enter again to continue). A card
plays before the campaign begins (the Prologue), before **every** level (the Act intros), and
after the final boss falls (the Epilogue). See `src/scenes/StoryScene.ts`.

![Story card — the typewriter reveal](images/04-story-prologue.png)

---

## Logline

A Spartan who gave his blood-oath to the gods discovers the war he bled in was a god's
entertainment, his brothers spent like coins and his shield-brother turned into the god's
blade. Stripped of everything but his will, he cuts a road through the Underworld's horrors
and up to Olympus to make the God of War kneel.

## Dramatic structure

The campaign is a five-act tragedy-into-vengeance. Each act is one playable level; the
emotional turn of each act is mirrored by a gameplay change (an ally, a betrayal, a boss, a
genre-flip into a chase, a final reckoning).

| Act | Level | Title | Story beat | Gameplay mirror |
|----|-------|-------|-----------|-----------------|
| Prologue | — | *The Oath of Blood* | The oath is sworn; the chains are set | Sets tone before play |
| I | 1 | *A Narrow Place* | Hold the pass — the duty he still believes in | Teaching gauntlet |
| II | 2 | *Wolves at the Treeline* | A shield-brother at his side… then the knife | **Ally → betrayal** |
| III | 3 | *The God Behind the Curtain* | The truth: the war was a stage, he the puppet | Longest fight → **Minotaur** |
| IV | 4 | *Run* | He strikes the god; the mountain answers | **Race** from a death-wall |
| V | 5 | *A Reckoning Among Gods* | The climb to Olympus; the final answer | **Cyclops → Ares** |
| Epilogue | — | *The Wolf Unbound* | Ares kneels; the oath is paid in kind | Victory screen |

## Theme & tone

- **Oaths as chains.** "Oaths sworn to gods are chains, and the gods are not kind." The hero's
  virtue (loyalty, duty) is exactly the lever used against him.
- **Betrayal & trust.** The ally mechanic literalises the theme: the game *gives* you a
  comrade, lets you rely on him, then turns him into the hardest non-boss enemy in the act.
- **Vengeance as payment.** The recurring coin metaphor — brothers "spent like coin", the oath
  "paid, every coin returned in kind" — frames the finale as a debt collected, not a triumph.
- **Man vs. gods.** "Gods do not fear men. They have never met a Spartan with nothing left to
  lose." The power fantasy is earned through escalating, mythic opposition.

---

## Characters

### Lykos — "the Wolf of Sparta" (the player)
The protagonist. A Spartan champion chosen by the gods to "hold the world against the dark."
Red-caped, gold-crested, spear-and-shield. The "wolf" epithet pays off literally in the
finale: the predator the gods made becomes the hunter of the pantheon. Stats and abilities in
[`03-mechanics-and-combat.md`](03-mechanics-and-combat.md).

### Brasidas — "the Betrayer" (Act II)
Lykos's shield-brother, introduced as a **friendly Spartan who fights at your side** (blue
trim, name-tagged above his head). At the betrayal threshold he reveals the god bought him:
*"The god promised me your glory, Lykos."* He becomes a 300-HP mini-boss — the act's true
test. (`src/entities/Ally.ts`, and the `brasidas` enemy in `src/config/EnemyData.ts`.)

### The unseen god / Ares (antagonist)
For three acts the enemy is "the god behind the curtain" — the unseen hand that staged the war
and bought Brasidas. In Act V he is named: **Ares, God of War**, "who wore my war like a
crown." He is the final boss.

### The mythic guardians
- **The Minotaur** — barring the road at the end of the Field of Immortals (Act III boss).
- **The Cyclops** — keeper of the gate to Olympus (Act V mid-boss).
- **The Taygetos Wolves, the Immortals, the Shades of the Slain** — the escalating horrors of
  the road. (Full bestiary in [`04-bestiary-enemies-and-bosses.md`](04-bestiary-enemies-and-bosses.md).)

---

## The full script (verbatim)

Every line below is reproduced exactly from `src/config/Story.ts`. Each card has an **act**
label (small gold caps), a **title**, and its body lines.

### PROLOGUE — *The Oath of Blood*
> They called me Lykos — the Wolf of Sparta.
> When the gods demanded a champion to hold the world against the dark,
> I gave my oath upon my own blood, and took up spear and shield.
> But oaths sworn to gods are chains, and the gods are not kind.
> This is the tale of how a Spartan became the bane of Olympus.

### ACT I — THE HOT GATES · *A Narrow Place*
![Act I intro card — A Narrow Place](images/05-story-act1.png)
> At the Hot Gates the mountains lean close, and the sea bars the way.
> Here a handful may hold against a host — if their hearts are iron.
> The enemy comes in bronze and dust. Hold the pass. Let none through.

### ACT II — DUSK MARCH · *Wolves at the Treeline*
> The pass is won, but the price is whispered among the ranks.
> My shield-brother Brasidas marches at my side — yet his eyes are cold,
> and the wolves of Taygetos circle, drawn by a scent of coming blood.
> Trust the man beside you, the elders say. They never met Brasidas.

### ACT III — FIELD OF IMMORTALS · *The God Behind the Curtain*
> I see it now: the war was a stage, and I its puppet.
> A god has spent my brothers like coin — and Brasidas was his blade.
> The Immortals bar the road to the one who pulls the strings.
> Through them, then. Through all of them. For Sparta. For myself.

### ACT IV — THE WRATH BEHIND · *Run*
> I struck the god in his pride, and the mountain answered for him.
> Stone and fire roll down behind me, swallowing the field of the dead.
> There is no shield for this — only my legs, and the will to live.
> Run, Wolf. Do not look back. RUN.

### ACT V — THE GATES OF OLYMPUS · *A Reckoning Among Gods*
> I have climbed past the ash and the wreckage of the world below.
> The Cyclops keeps the gate; beyond it waits Ares, who wore my war like a crown.
> Gods do not fear men. They have never met a Spartan with nothing left to lose.
> One last march. Then let Olympus answer for what it spent.

### EPILOGUE — *The Wolf Unbound*
![Epilogue card — The Wolf Unbound](images/18-victory-story.png)
> Ares kneels in his own blood, and the God of War learns at last to fear.
> The gods wagered a Spartan would break. They wagered poorly.
> Olympus trembles — the oath is paid, every coin returned in kind.
> They made me a wolf. Now the whole pantheon is my hunting ground.

---

## In-game dialogue & banners (non-card text)

Beyond the story cards, the game speaks to the player through **banners** and **toasts** during
play (`src/scenes/GameScene.ts`):

| Trigger | Text |
|---------|------|
| Level start | `LEVEL <n>` / *<level name>* |
| **Betrayal** (cross x = 1750 in Act II) | **BETRAYAL** — *"The god promised me your glory, Lykos."* |
| Checkpoint crossed | *Checkpoint reached* (gold toast) |
| Combat level cleared (not final) | **LEVEL CLEARED** — *Advancing…* |
| Final level cleared | **VICTORY** — *Sparta endures!* |
| Race stage completed (Act IV) | **ESCAPED** — *You outran the mountain's wrath.* |

The race stage also replaces the "enemies left" HUD readout with a stark **`RUN →`** prompt
(see [`06-ui-art-audio-controls.md`](06-ui-art-audio-controls.md)).

---

## Narrative-to-mechanics map (why each beat lands)

The script never explains a mechanic — the **level does**. This is the spine of the whole
design:

- *"Hold the pass. Let none through."* → Act I is a clear-every-enemy gauntlet that teaches the
  combat verbs one threat at a time.
- *"Trust the man beside you… They never met Brasidas."* → Act II literally hands you an ally,
  earns your reliance on him through a hard early stretch, then converts him into a mini-boss at
  the exact line of the betrayal.
- *"The war was a stage, and I its puppet."* → Act III is the longest, most punishing fight,
  surfacing the elite **Immortals** and the mimic **Shades** before the Minotaur — the reveal
  that the opposition has been more-than-mortal all along.
- *"There is no shield for this — only my legs."* → Act IV removes combat as the answer entirely
  and makes survival a footrace; even the player's block (their core defensive verb) is useless
  against the wall.
- *"Let Olympus answer for what it spent."* → Act V stacks every elite type and two gods to
  cash the revenge promised since the Prologue.

Continue reading: [`05-level-design.md`](05-level-design.md) shows exactly how each of these
beats is built, platform by platform and spawn by spawn.
