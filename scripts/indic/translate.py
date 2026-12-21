#!/usr/bin/env python3
"""IndicTrans2 distilled translation (AI4Bharat, MIT), external companion.
Usage: translate.py <from> <to> <text>   langs: en ur hi
Models download once to ~/.cache/openanimate/indic/hf (HF cache)."""
import os, sys
os.environ.setdefault("HF_HOME", os.path.expanduser("~/.cache/openanimate/indic/hf"))
os.environ.setdefault("TRANSFORMERS_OFFLINE", "0")

LANG = {"en": "eng_Latn", "ur": "urd_Arab", "hi": "hin_Deva"}
MODELS = {
    ("en", "ur"): "ai4bharat/indictrans2-en-indic-dist-200M",
    ("en", "hi"): "ai4bharat/indictrans2-en-indic-dist-200M",
    ("ur", "en"): "ai4bharat/indictrans2-indic-en-dist-200M",
    ("hi", "en"): "ai4bharat/indictrans2-indic-en-dist-200M",
    ("ur", "hi"): "ai4bharat/indictrans2-indic-indic-dist-320M",
    ("hi", "ur"): "ai4bharat/indictrans2-indic-indic-dist-320M",
}

def main():
    src, tgt, text = sys.argv[1], sys.argv[2], " ".join(sys.argv[3:])
    if (src, tgt) not in MODELS:
        print(f"unsupported pair {src}->{tgt}", file=sys.stderr); sys.exit(2)
    import torch
    from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
    name = MODELS[(src, tgt)]
    tok = AutoTokenizer.from_pretrained(name, trust_remote_code=True)
    model = AutoModelForSeq2SeqLM.from_pretrained(name, trust_remote_code=True)
    model.eval()
    tagged = f"{LANG[src]} {LANG[tgt]} {text}"
    inputs = tok(tagged, return_tensors="pt", padding=True, truncation=True, max_length=256)
    with torch.no_grad():
        out = model.generate(**inputs, max_length=256, num_beams=4)
    print(tok.batch_decode(out, skip_special_tokens=True)[0].strip())

if __name__ == "__main__":
    main()
