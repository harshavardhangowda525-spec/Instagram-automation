"""Makes the realistic people. None of them is a real person. See daily/people.md.
Run inside an empty working folder that has 25 GB free, with torch, diffusers, transformers and safetensors installed:
  python people.py get        fetch Z-Image Turbo from Docker's registry, check every file, keep it in half precision
  python people.py describe   turn the descriptions into numbers (needs 9 GB of memory), then text_encoder can go
  python people.py make red-happy red-sad ...   about 160 seconds each on a 4-core machine with AMX
"""
import hashlib, json, os, subprocess, sys, threading, time, urllib.request
R = 'ai/z-image-turbo'
WHO = dict(
    red='a woman aged 30 with long dark hair, a small bindi and a plain red cotton kurta',
    gold='a woman aged 42 with dark hair tied back, small gold earrings and a plain mustard yellow cotton kurta',
    pink='a woman aged 26 with shoulder-length wavy dark hair and a plain magenta cotton kurta',
    green='a woman aged 50 with greying dark hair in a bun, glasses and a plain dark green cotton saree',
    violet='a man aged 27 with short black hair, light stubble and a plain purple t-shirt',
    blue='a man aged 45 with a thick moustache, short greying hair and a plain blue shirt',
    orange='a man aged 34 with a short beard and a plain orange polo shirt',
    teal='a man aged 38, clean-shaven, with glasses and a plain teal shirt')
MOOD = dict(happy='smiling warmly with teeth showing', sad='looking worried and upset, frowning, brows drawn together, mouth closed, not smiling')


def words(who, mood):
    return (f'A real candid portrait photograph of {WHO[who]}, an ordinary Indian shop customer, {MOOD[mood]}, looking at the camera. '
            'Waist-up, both shoulders and the whole head inside the frame with empty space above the head and at both sides. Plain light grey studio background. '
            'Soft window light, 50mm lens, natural skin texture with pores, realistic, sharp focus.')


def token():
    return json.loads(subprocess.check_output(['curl', '-s', f'https://auth.docker.io/token?service=registry.docker.io&scope=repository:{R}:pull']))['token']


def fetch(digest, size, out, k=10):
    """Ten connections at once: one alone is slow."""
    n = (size + k - 1) // k
    url = subprocess.check_output(['curl', '-s', '-o', '/dev/null', '-w', '%{redirect_url}', '-H', 'Authorization: Bearer ' + token(), f'https://registry-1.docker.io/v2/{R}/blobs/{digest}']).decode()
    with open(out, 'wb') as f:
        f.truncate(size)

    def go(i):
        a, b = i * n, min(size, (i + 1) * n) - 1
        while a <= b:
            try:
                q = urllib.request.urlopen(urllib.request.Request(url, headers={'Range': f'bytes={a}-{b}'}), timeout=60)
                with open(out, 'r+b') as f:
                    f.seek(a)
                    while c := q.read(1 << 20):
                        f.write(c)
                        a += len(c)
            except OSError as e:
                print('again', i, type(e).__name__, flush=True)
                time.sleep(2)
    ts = [threading.Thread(target=go, args=(i,)) for i in range(k)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    h = hashlib.sha256()
    with open(out, 'rb') as f:
        while c := f.read(1 << 24):
            h.update(c)
    if 'sha256:' + h.hexdigest() != digest:
        raise SystemExit(f'{out} is damaged')


def get():
    import torch
    from safetensors import safe_open
    from safetensors.torch import save_file
    m = json.loads(subprocess.check_output(['curl', '-s', '-H', 'Authorization: Bearer ' + token(), '-H', 'Accept: application/vnd.oci.image.manifest.v1+json', f'https://registry-1.docker.io/v2/{R}/manifests/safetensors']))
    for l in m['layers']:
        p = 'model/' + l['annotations']['org.cncf.model.filepath']
        os.makedirs(os.path.dirname(p), exist_ok=True)
        if os.path.exists(p):
            continue
        fetch(l['digest'], l['size'], p + '.part')
        if p.startswith('model/transformer/') and p.endswith('.safetensors'):
            with safe_open(p + '.part', 'pt') as f:
                half = {k: f.get_tensor(k).to(torch.bfloat16) for k in f.keys()}
            save_file(half, p + '.half', metadata={'format': 'pt'})
            os.remove(p + '.part')
            os.rename(p + '.half', p)
        else:
            os.rename(p + '.part', p)
        print(p, flush=True)


def describe():
    import torch
    from diffusers import ZImagePipeline
    from transformers import AutoTokenizer, Qwen3Model
    pipe = ZImagePipeline(scheduler=None, vae=None, transformer=None, tokenizer=AutoTokenizer.from_pretrained('model/tokenizer'), text_encoder=Qwen3Model.from_pretrained('model/text_encoder', torch_dtype=torch.bfloat16))
    with torch.no_grad():
        torch.save({f'{p}-{m}': pipe.encode_prompt(words(p, m), do_classifier_free_guidance=False, device='cpu')[0][0].clone() for p in WHO for m in MOOD}, 'words.pt')


def make(names):
    import torch
    from diffusers import AutoencoderKL, FlowMatchEulerDiscreteScheduler, ZImagePipeline, ZImageTransformer2DModel
    said = torch.load('words.pt')
    pipe = ZImagePipeline(scheduler=FlowMatchEulerDiscreteScheduler.from_pretrained('model/scheduler'), vae=AutoencoderKL.from_pretrained('model/vae', torch_dtype=torch.float32), text_encoder=None, tokenizer=None,
                          transformer=ZImageTransformer2DModel.from_pretrained('model/transformer', torch_dtype=torch.bfloat16, low_cpu_mem_usage=True))
    os.makedirs('raw', exist_ok=True)
    for n in names:
        with torch.no_grad():
            # One seed per person, so the happy and the sad picture show the same face.
            im = pipe(prompt=None, prompt_embeds=[said[n]], width=576, height=704, num_inference_steps=8, guidance_scale=0.0, generator=torch.Generator().manual_seed(100 + list(WHO).index(n.split('-')[0]))).images[0]
        im.save(f'raw/{n}.png')
        print(n, flush=True)


if __name__ == '__main__':
    {'get': get, 'describe': describe, 'make': lambda: make(sys.argv[2:])}[sys.argv[1]]()
