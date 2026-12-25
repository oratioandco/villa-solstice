# Act I clue sheet: The Vanished Host

Source of truth for the text: `src/story.js` (identical to the committed reference bundle; verified, see the PR).
Status of this sheet: read from the story data and confirmed by the scripted playthrough (`npm run playthrough`). It is **not** a player test.

## Timeline (as the player can reconstruct it)

| Time | Event | Where the player learns it |
|---|---|---|
| 2:30 | The painter finishes the balcony rail; the terracotta paint stays wet | Conservatory Terrace, "Look at the railing" (`fact_wet_paint`) |
| 3:00 | Funicular cable snaps, the car has not moved since | Funicular Landing, "Read the station notice" (`fact_broken_funicular`; the station sign also reads "OUT OF SERVICE 3:00 PM") |
| 3:15 | High tide: only the bell is above water on the lower pier | Aquamarine Pool Deck, "Look over the sea wall" (`fact_high_tide`; the sign reads "HIGH WATER 3:15 PM") |
| 3:30 | Valentina's alibi: "I took the funicular down" | Testimony beat 1 |
| 3:45 | Valentina climbs onto the balcony to take back a contract | Confession (`val_confess`) |
| by 4:00 | "By four, Lorenzo Bellini had vanished from his locked conservatory" | Intro line (`intro`) |

## Facts, where they are, what they break

| Fact | Found at (x) | Caption | Contradicts | Her pre-written pivot after you confront her |
|---|---|---|---|---|
| Wet paint on the rail, 2:30 | Conservatory Terrace (755), after the scene caption "An overturned espresso. A shattered monocle. And that pool of red? Only aperitif." | "The painter finished at half past two. The terracotta on the rail is still wet." | Beat 3, "Spotless hands": "I certainly never touched Lorenzo's balcony rail. Look at my gloves!" | "How very persistent that colour is." Then the glove line: terracotta on her right glove |
| Snapped cable, 3:00 | Funicular Landing (2940) | "Three o’clock. A snapped cable. The car hasn’t moved since." | Beat 1, "The descent": "At half past three I took the funicular down." | "Well, yes. It was hanging there. Quite useless." |
| High tide, 3:15 | Aquamarine Pool Deck (2230) | "Since a quarter past three, the only thing above water on the lower pier has been the bell." | Beat 2, "An afternoon read": "I spent a perfectly dry half hour reading on the pier." | "Oh, very well. The waves were coming over the steps." |

Gating: Valentina (x ≈ 1370 on the walk, between the first and second hotspot) only starts testimony once all three facts are found. Before that she says "Take a turn about the grounds first, darling. I'll be here." The idle hint line names the nearest unfound spot ("The conservatory balcony", "The lower cove", "The funicular station"), then "Valentina at the espresso bar" once all three are found.

Testimony always runs in the same order (cable, tide, paint), whatever order the facts were found in.

## Confession and hook (after beat 3)

1. `glove`: terracotta on her right glove.
2. `val_confess`: climbed onto the balcony at a quarter to four for a contract.
3. `val_contract`: her name on the plans for a "singing fountain".
4. `val_missing`: the conservatory was already empty, aperitif still swirling.
5. `val_latch`: a hidden brass floor latch beneath the espresso table was clicking shut. This is the hook for the next act ("The Architect’s Trapdoor").

## Asides (optional, one per beat, no effect on the outcome)

| Beat | Aside | Her answer |
|---|---|---|
| 1 | "Was it crowded?" | "Just me, my hat and a very small dog. The dog got off first." |
| 2 | "What were you reading?" | "My memoirs. I find the second volume particularly difficult to put down." |
| 3 | "Did you see Lorenzo?" | "I hardly saw the man all summer. Not since he took up the accordion." |

## Settled findings (villa-solstice#5)

### F1. Testimony cannot be failed: settled
Every testimony now offers the same three clues in the same order, worded as things the player saw, with the time (keys 1 to 3): "Wet paint on the balcony rail (2:30)", "High tide over the pier (3:15)", "Snapped funicular cable (3:00)". The joke question is key 4, italic with a dashed underline, once per testimony. Only the matching clue advances (cable, then tide, then paint): the Journalist says the old reply ("The cable snapped at three.", "The pier was underwater.", "May I see your right glove?"), then Valentina gives her existing pivot. A wrong clue never ends or resets anything. She answers with one line, the testimony line returns and all clues can be chosen again. After two wrong clues in one testimony the guide line reads "Think back to the funicular station" (or "the lower cove", "the conservatory balcony"). There is still no losing state.

New lines (Valentina, after a wrong clue):
1. "Fascinating, darling. And what has that to do with the funicular?"
2. "Perhaps so. But I was speaking of the pier."
3. "You do wander. We were admiring my gloves."

The confession now waits for "Continue" on every line; it no longer moves on by itself.

### F2. Timeline continuity: settled
The intro now reads "By four, Lorenzo Bellini had vanished from his locked conservatory. Dinner was still scheduled for six." That fits Valentina finding the room already empty at a quarter to four. "Locked conservatory" still has no line explaining how she climbed in from the balcony; that stays open for Act II.

### F3. The player could not tell which clues they held: settled (villa-solstice#7)
While walking the grounds the top right shows "Notebook 1/3" (key N, or tap). The panel lists each found clue with its label and the Journalist's full line. A missing clue shows only where to look ("Look around the lower cove."), which is the same wording as the idle hint and gives nothing away. The control is hidden during the testimony and the confession, where the clues are the choices.

After each clue the guide line reads "Noted · 1 of 3 clues in your notebook". When Valentina brushes the player off it reads "2 clues still to find · 1 of 3 in your notebook".

The first clue is the second step of the balcony close-up. Leaving after the first line (arrow key or Escape) used to leave the spot looking examined, with no clue. Now the terrace button reads "Look at the railing" and gives the clue in one step.

No story line changed. The idle hint still waits 2.3 s.

### F4. The ending gave no reason for a second run: partly settled (villa-solstice#8)
"Act I Complete" now shows two lines for the run just played: "Three stories broken · 2 wrong clues" (or "no wrong clue") and "Side questions asked · 1 of 3". Both start at zero on "Replay Act I". Nothing is stored between visits and nothing can be lost.

Left out on purpose: a list of open story questions on the ending screen. The invited playthrough should record what the player wants to explore next in their own words.

### F5. One press too many threw the player out of the ending: settled (villa-solstice#12)
On the ending screen E, Space, Enter and the number keys do nothing; replay starts only from the "Replay Act I" button, which ignores input for the first second after the ending appears and has a visible focus ring. Measured on `ecc1f4a`: the 6th Space press restarted the act and cleared the tally.

## Further observations for the triage (not in scope of #3)

- The scene caption names a "shattered monocle", an overturned espresso and a pool of aperitif. The aperitif and the espresso table come back in the confession (`val_missing`, `val_latch`); the monocle never does. A clue that never pays off reads as noise on a second playthrough.
- The dialogue table had 20 lines before #5 (now 26: three Journalist replies and three wrong-clue lines added). All are reachable in one playthrough: the intro, scene, 3 facts, the brush-off, 3 alibis, 3 pivots, 3 aside answers, glove and 4 confession lines.
- Voices are absent by design: every line plays a synthesized tone cadence.
- The "HIGH WATER" sign texture renders poorly in the `?compat` software renderer (the "H" glyphs look like bars). Not checked under WebGL.
