"""Makes the realistic things (cakes, a tiffin, a salon chair). See daily/people.md.
Run `python things.py all` in the same kind of working folder as people.py, with its `hf` and `model` folders. It needs 19 GB free: the text part is deleted before the picture part arrives.
About 40 to 140 seconds for each thing, after some ten minutes of fetching. To add things, change T. Delete `model` afterwards."""
import json,os,subprocess,sys,time,importlib.util
s=importlib.util.spec_from_file_location('people',os.path.join(os.path.dirname(os.path.abspath(__file__)),'people.py')); P=importlib.util.module_from_spec(s); s.loader.exec_module(P)
import torch
torch.set_num_threads(4)
A='A real product photograph of '; Z=' Whole object inside the frame with empty space on every side. Plain light grey studio background. Soft window light, 50mm lens, realistic, natural texture, sharp focus. No text, no logo.'
T=dict(
 redcake='a whole round red velvet cake with white cream frosting and red crumbs on top, one slice cut out so the red layers show, on a white cake stand.',
 chococake='a whole round chocolate truffle cake with glossy dark ganache and chocolate curls, on a white cake stand.',
 pinecake='a whole round pineapple cream cake with white cream, pineapple pieces and red cherries on top, on a white cake stand.',
 emptystand='an empty white ceramic cake stand with only a few red velvet cake crumbs and a smear of cream left on it.',
 tiffin='an open round Indian stainless steel tiffin carrier, its four steel containers side by side on a table: one with white rice, one with yellow dal, one with green vegetable curry, one with folded rotis.',
 tap='a chrome kitchen tap mounted on a short piece of white tiled wall, broken, with water spraying and dripping from its loose joint.',
 curtains='a white framed window with long royal blue curtains hanging from a wooden rod, tied at the sides, sunlight through the glass.',
 chair='an empty black leather hair salon chair with chrome arms and a round chrome base, three-quarter view.')
def layers():
    return json.loads(subprocess.check_output(['curl','-s','-H','Authorization: Bearer '+P.token(),'-H','Accept: application/vnd.oci.image.manifest.v1+json',f'https://registry-1.docker.io/v2/{P.R}/manifests/safetensors']))['layers']
def get(part,half):
    from safetensors import safe_open
    from safetensors.torch import save_file
    for l in layers():
        p=l['annotations']['org.cncf.model.filepath']
        if not p.startswith(part): continue
        o='model/'+p; os.makedirs(os.path.dirname(o),exist_ok=True)
        if os.path.exists(o): continue
        print(p,l['size'],flush=True); P.fetch(l['digest'],l['size'],o+'.part')
        if half and p.endswith('.safetensors'):
            with safe_open(o+'.part','pt') as f: d={k:f.get_tensor(k).to(torch.bfloat16) for k in f.keys()}
            os.remove(o+'.part'); save_file(d,o,metadata={'format':'pt'}); del d
        else: os.rename(o+'.part',o)
if sys.argv[1]=='all':
    if not os.path.exists('things.pt'):
        get('text_encoder/',False)
        from diffusers import ZImagePipeline
        from transformers import AutoTokenizer,Qwen3Model
        pipe=ZImagePipeline(scheduler=None,vae=None,transformer=None,tokenizer=AutoTokenizer.from_pretrained('hf/tokenizer'),text_encoder=Qwen3Model.from_pretrained('model/text_encoder',torch_dtype=torch.bfloat16))
        with torch.no_grad(): torch.save({k:pipe.encode_prompt(A+v+Z,do_classifier_free_guidance=False,device='cpu')[0][0].clone() for k,v in T.items()},'things.pt')
        del pipe; import shutil; shutil.rmtree('model/text_encoder'); print('described',flush=True)
    get('transformer/',True); print('model ready',flush=True)
from diffusers import AutoencoderKL,FlowMatchEulerDiscreteScheduler,ZImagePipeline,ZImageTransformer2DModel
said=torch.load('things.pt'); pipe=ZImagePipeline(scheduler=FlowMatchEulerDiscreteScheduler.from_pretrained('hf/scheduler'),vae=AutoencoderKL.from_pretrained('hf/vae',torch_dtype=torch.float32),text_encoder=None,tokenizer=None,transformer=ZImageTransformer2DModel.from_pretrained('model/transformer',torch_dtype=torch.bfloat16,low_cpu_mem_usage=True))
os.makedirs('things',exist_ok=True)
for i,n in enumerate(T):
    if os.path.exists(f'things/{n}.png'): continue
    t=time.time()
    with torch.no_grad(): im=pipe(prompt=None,prompt_embeds=[said[n]],width=608,height=608,num_inference_steps=8,guidance_scale=0.0,generator=torch.Generator().manual_seed(300+i)).images[0]
    im.save(f'things/{n}.png'); print('DONE',n,round(time.time()-t),flush=True)
