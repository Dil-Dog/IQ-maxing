"""ABOUT THIS FILE
Records the Chess Coach's lines with Breeze TTS 2 on an NVIDIA card with 8 GB, many lines at a time.
usage: python record.py lines.json BREEZE_TTS_REPO WEIGHTS_DIR OUT_DIR [BATCH=32] [LIMIT]
lines.json: {"ref_text", "lines": [[name, text, seed]]}. Each line becomes OUT_DIR/name.wav. Lines that exist are skipped, so a
stopped run goes on where it was. The text encoder stays in normal memory (it doesn't fit on the card with the rest)."""
import json, os, sys, time, pathlib, torch, numpy as np, soundfile as sf
LIST, REPO, W, OUT = sys.argv[1:5]; BATCH = int(sys.argv[5]) if len(sys.argv) > 5 else 32; LIMIT = int(sys.argv[6]) if len(sys.argv) > 6 else 10**9
sys.path.insert(0, REPO)
from transformers import AutoTokenizer
from qwen_tts import Qwen3TTSTokenizer
from models.breeze import BreezeForConditionalGeneration
from breeze_infer.runtime import set_all_seeds, update_generation_config_for_breeze
from breeze_infer.templates import get_template, prepare_inputs
D = json.load(open(LIST, encoding="utf8")); REF = str(pathlib.Path(LIST).resolve().parent / "veteran-ref.wav"); os.makedirs(OUT, exist_ok=True)
tok = AutoTokenizer.from_pretrained(W, fix_mistral_regex=False)
model = BreezeForConditionalGeneration.from_pretrained(W, dtype=torch.bfloat16, attn_implementation="eager").eval()
GPU, CPU = torch.device("cuda:0"), torch.device("cpu")
torch.cuda.set_per_process_memory_fraction(0.93)  # smaller batches instead of spilling into slow shared memory
def move(x, d):
    if torch.is_tensor(x): return x.to(d, torch.bfloat16) if d == GPU and x.is_floating_point() else x.to(d)
    if isinstance(x, tuple) and not hasattr(x, "_fields"): return tuple(move(y, d) for y in x)
    if isinstance(x, list): return [move(y, d) for y in x]
    if hasattr(x, "items"):
        for k, v in list(x.items()): x[k] = move(v, d)
    return x
enc = model.text_encoder; model.text_encoder = None; model.to(GPU); model.text_encoder = enc.float()  # most laptop processors are slow at bfloat16
enc_s = [0.0, 0.0]  # start of this pass, total seconds in the text encoder
rows = [None]
def before(m, a, k):  # every line carries the same reference text: read each different text once
    enc_s[0] = time.time(); k = move(dict(k), CPU); ids = k["input_ids"]
    keys = [tuple(r) for r in torch.cat([ids, k["attention_mask"]], 1).tolist()]
    first = {}; [first.setdefault(t, i) for i, t in enumerate(keys)]
    keep = list(first.values()); place = {i: n for n, i in enumerate(keep)}; rows[0] = torch.tensor([place[first[t]] for t in keys])
    for n in ("input_ids", "attention_mask", "position_ids"): k[n] = k[n][keep]
    return a, k
def pick(x):
    if torch.is_tensor(x): return x[rows[0]]
    return tuple(pick(y) for y in x) if isinstance(x, (tuple, list)) else x
def after(m, a, o):
    for n, v in list(o.items()): o[n] = pick(v)
    enc_s[1] += time.time() - enc_s[0]; return move(o, GPU)
enc.register_forward_pre_hook(before, with_kwargs=True); enc.register_forward_hook(after)
type(model).device = property(lambda s: GPU)
audio_tok = Qwen3TTSTokenizer.from_pretrained(os.path.join(W, "audio_tokenizer"), device_map="cuda:0")
update_generation_config_for_breeze(model)
todo = [x for x in D["lines"] if not os.path.exists(f"{OUT}/{x[0]}.wav")][:LIMIT]
todo.sort(key=lambda x: (x[2], len(x[1])))  # same seed and similar length together
print(len(todo), "lines to go", flush=True); t0, done, sec, i = time.time(), 0, 0.0, 0
while i < len(todo):
    part = [x for x in todo[i:i + BATCH] if x[2] == todo[i][2]]
    set_all_seeds(part[0][2] + i)
    req = [{"id": x[0], "text": x[1], "speaker": "S0", "ref_audio_path": REF, "ref_text": D["ref_text"]} for x in part]
    try:
        inp = prepare_inputs(tok, audio_tok, model, req, get_template("ref_clone_tata"), guidance_scale=1.0, guidance_scale_ref=None, guidance_scale_ins=None)
        with torch.inference_mode():
            o = model.generate(**inp, output_audio=True, audio_tokenizer=audio_tok, repetition_penalty=1.1, max_new_tokens=400)
    except torch.cuda.OutOfMemoryError:
        torch.cuda.empty_cache(); BATCH = max(1, len(part) // 2); print("card full, now", BATCH, "at a time", flush=True); continue
    sr = int(getattr(audio_tok, "sample_rate", None) or 24000)
    for x, a in zip(part, o.audio if hasattr(o, "audio") else o):
        a = a.float().cpu().numpy().reshape(-1) if torch.is_tensor(a) else np.asarray(a, np.float32).reshape(-1)
        sf.write(f"{OUT}/{x[0]}.tmp.wav", a, sr); os.replace(f"{OUT}/{x[0]}.tmp.wav", f"{OUT}/{x[0]}.wav"); sec += len(a) / sr
    i += len(part); done += len(part); el = time.time() - t0
    print(f"{done}/{len(todo)}  {el/60:.1f} min  {sec/el:.1f}x real time  about {el/done*(len(todo)-done)/60:.0f} min left  (text encoder {enc_s[1]/60:.1f} min)", flush=True)
