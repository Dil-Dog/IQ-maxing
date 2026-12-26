# Recording the Chess Coach's voice
What a computer with an NVIDIA card (8 GB) needs to record the coach's lines. The voice model is Breeze TTS 2 (github.com/breezeblue-ai/breeze-tts, weights
huggingface.co/BreezeBlue/Breeze-TTS-2, about 7 GB, non-commercial use).
- `lines.json`: the lines still to record (made from the full list in the project files).
- `veteran-ref.wav`: the coach's voice, the clip every line is copied from.
- `record.py`: records them; its note says how to run it.
After recording: the project's voice README ("v181" and "v184") says how the takes become the files in `voice/`.
