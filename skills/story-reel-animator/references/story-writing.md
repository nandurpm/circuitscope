# Writing the story

These reels work because they are **small true-feeling family stories about one ordinary object**, told quietly,
with a turn at the end that the viewer feels before it is said. Write like that.

## The shape (use it for anything 20 s or longer)

1. **Title = one everyday object or moment** everyone from the place owns or remembers: a lunch packet, a pair of
   glasses, a coin pot, a bicycle, an umbrella, a power cut, a school bag, a radio, the first salary.
   The object appears in the first shot and again in the last shot.
2. **Open on a ritual.** "Every morning…", "Every night…", "Whenever it rained…", "For thirty years…". The viewer
   recognises it at once.
3. **A quiet sacrifice by someone who loves the narrator** (Amma, Achan, Ammoomma, Appooppan, an elder sibling, a
   teacher). Never explain it. Show it through one specific detail and let the viewer work it out.
4. **A small twist or secret** the narrator only understood later (optional in very short pieces).
5. **A time jump:** "Years later…", "Yesterday…", "Today…".
6. **Role reversal:** the narrator now does the thing for the elder, or for their own child.
7. **A payoff line of 1–5 words**, usually dialogue, shown in quotes (it renders in italics): "Can you see now?",
   "Hold on tight, Achan.", "Both."
8. **End card:** the opening image again, with the title.

Short versions keep 1, 2, 3, 5/6 and 7. Never add a moral at the end — the payoff line does the work.

## Sentences

- Short declarative sentences. One idea per sentence. First person ("I", "my Amma") or close third person.
- One precise sensory detail beats three adjectives: the sound of bangles, the smell of the rain, the warm rice,
  the cracked lens.
- Use the family words people really use (Amma, Achan, Ammoomma, Uppa, Umma, Chettan, Chechi…).
- Write `...` where you want a breath inside a sentence; the TTS pauses there and the caption shows a comma.
- Put each sentence on its own line in `vo/script.txt`. The video's captions show only these words. Write an
  English translation for the user in the chat so they can follow the script; put it in `vo/english.txt`
  (line for line, natural English, family words like Amma and Achan untranslated) only if the user wants English
  subtitles on the video.

## Length

The narrator is slow and warm: about **11–13 Malayalam characters per second** (roughly 2 words/s) with pauses
between sentences.

| Video | Narration | Malayalam words | Script lines |
|---|---|---|---|
| 15 s | ~12 s | 15–20 | 3 |
| 20 s | ~17 s | 22–30 | 4 |
| 30 s | ~27 s | 35–45 | 5–6 |
| 60 s | ~55 s | 75–95 | 9–12 |
| 90 s | ~85 s | 115–140 | 14–18 |

## Tamil

Use the family words people really use (அம்மா, அப்பா, பாட்டி, தாத்தா, அக்கா, அண்ணா). Prefer warm spoken-style
Tamil over formal written Tamil unless asked. The Malayalam pace and word counts above are a starting point only:
check the real voice-over length. Props: steel tumbler, kolam, veshti, thinnai, hurricane lamp.

## Tamil pace and word counts

Planning figures only (not measured from a recording): a slow, warm Tamil narrator speaks about **1.7–2 words per
second** with pauses, a little slower than the Malayalam table because spoken Tamil lines often carry longer verb
endings. Always time the real voice-over and fit the shots to it.

| Video | Narration | Tamil words | Script lines |
|---|---|---|---|
| 15 s | ~12 s | 18–24 | 3–5 |
| 20 s | ~17 s | 28–34 | 4–6 |
| 30 s | ~27 s | 44–54 | 6–8 |
| 60 s | ~55 s | 90–110 | 11–15 |

## Arc 2: "Casual Habit → Quiet Flip"

For civic sense, blind beliefs, progressive thought and body shaming. (The "quiet sacrifice / everyday object" arc
above is Arc 1.)

1. **A familiar remark or habit** people do casually at home or on the street: "Don't go, a cat crossed." "You've
   become so dark." A wrapper tossed from a bus.
2. **One concrete visual detail showing its silent cost.** The missed bus, the dupatta pulled tighter, the old man
   bending to pick up the wrapper. Never a lecture.
3. **The mirror / reversal:** a calm question from a child, the same rule flipped back on the speaker, or reality
   breaking the superstition.
4. **A quiet payoff line of 1–5 words.** Then stop. No moral.

Handle people kindly: the one with the habit is someone we love, not a villain. In body-shaming stories never make the
body the joke, and let the person shamed keep their dignity (the remark floats as `whisperTag`, the camera stays on
their face or hands). Show the belief or behaviour, not a caricature of a community.

Working example: `examples/karuppu-poonai/` (Tamil, black-cat belief).

## Title card text

`title: {native, en, meaning}` (`ta` and `ml` work too) — the Malayalam or Tamil title (the object), its English transliteration and a 2–4 word English
meaning ("the packed lunch", "the spectacles").

## Show the user before spending credits

When you write the script yourself, show the Malayalam lines, the English lines, the title and a one-line shot idea
per sentence. Wait for an OK (or edits) before generating the voice.

## Example (15 s)

```
എല്ലാ ദിവസവും രാവിലെ... അമ്മ എനിക്ക് പൊതിച്ചോറ് കെട്ടിത്തരും.
ചോറിനടിയിൽ... എന്നും ഒരു മുട്ട ഒളിപ്പിച്ചിട്ടുണ്ടാകും.
അമ്മയുടെ പൊതിയിൽ... ഒരിക്കലും മുട്ട ഉണ്ടായിരുന്നില്ല.
```
```
Every morning, Amma packed my lunch in a banana leaf.
Under the rice, there was always an egg, hidden.
Amma's own packet never had one.
```
Title: പൊതിച്ചോറ് / Pothichoru / the packed lunch. Built in `examples/pothichoru/`.
