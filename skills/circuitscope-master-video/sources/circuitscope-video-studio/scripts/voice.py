#!/usr/bin/env python3
"""DISABLED in CircuitScope Version 4.

Tamil narration is generated EXTERNALLY and supplied by the user as MP3/WAV. This skill is responsible for video production and audio
integration only: it must not generate or synthesise narration, clone voices, or select/replace the narrator. The former Edge-TTS /
ElevenLabs code was removed so no voice-generation dependency remains. Use `create.py --narration <user_file>` instead.
"""
import sys

DEFAULT_VOICE=None

class NarrationPolicyError(RuntimeError):pass

def synthesize_scenes(*args,**kwargs):
    raise NarrationPolicyError('Narration synthesis is disabled in CircuitScope v4. Request the user\'s externally generated Tamil narration (MP3/WAV).')

if __name__=='__main__':
    sys.exit('voice.py is disabled in CircuitScope v4: narration is supplied externally by the user (create.py --narration FILE).')
