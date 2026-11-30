# Using CircuitScope Video Studio (Version 4)

Part of `/circuitscope-master-video`. Typical request:

> /circuitscope-master-video Topic: <topic>. Narration: <attached Tamil MP3/WAV>. English translation: <text>. Planned visuals: <notes>. Special requirements: <theme/atmosphere if any>.

Claude measures the narration, plans scenes to it, renders with the light CircuitScope theme (unless you request otherwise), burns English subtitles, adds music/SFX and the original logo outro, verifies the MP4, builds the bilingual cover, and returns exactly two files: `CircuitScope_<Topic>.mp4` and `CircuitScope_<Topic>_Cover.png`.

Limits: narration is never generated; no API keys or voices are bundled; Blender/3D lanes need Blender installed; if a tool is unavailable Claude reports it instead of faking output.
