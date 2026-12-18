# Voice direction — Google AI Studio (Generate speech)

## Voice recommendation
1. Puck — male, upbeat, energetic; best fit for a fast storytelling Short.
2. Orus — male, confident/firm; if Puck sounds too youthful, use Orus for a documentary feel.
3. Fenrir — male, expressive/dramatic; alternative if the first two sound flat in Bahasa Indonesia.

## Style line (paste into the style instruction box, NOT into the transcript)
Narrate in Bahasa Indonesia as an excited storyteller telling a true story to young viewers. Fast, brisk pace, no long pauses between sentences. Clear Indonesian articulation, energetic and amused when the executives laugh at Carlson, and warmly triumphant at the Xerox 914 ending. Emphasize the words DITOLAK, ASTORIA, IBM, and Xerox 914. Read "10-22-38 ASTORIA" as "sepuluh dua puluh dua tiga delapan, Astoria" in spirit but keep the wording natural, and read "914" clearly. No intro, no outro, no extra words — only the script.

## Settings / notes
- Target duration: 55–70 seconds for the ~170-word script.
- Download WAV and save as: videos/chester-carlson-copier/vo.wav
- Listen back fully before sending: no added intro/outro, no missing lines, numbers read clearly.
- Then tell Claude: "voice is in" — next step is word timing (node tools/words.mjs videos/<slug> --align).
