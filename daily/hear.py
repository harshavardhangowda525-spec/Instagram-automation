import sys, numpy as np, sherpa_onnx as so, soundfile as sf
L=sys.argv[1]+"/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/"
r=so.OfflineRecognizer.from_transducer(L+"encoder.int8.onnx",L+"decoder.int8.onnx",L+"joiner.int8.onnx",L+"tokens.txt",num_threads=3,model_type="nemo_transducer")
for f in sys.argv[2:]:
    a,sr=sf.read(f,dtype="float32"); s=r.create_stream(); s.accept_waveform(sr,a); r.decode_stream(s); print(s.result.text,"\n")
