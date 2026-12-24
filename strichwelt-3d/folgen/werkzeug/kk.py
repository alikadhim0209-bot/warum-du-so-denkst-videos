import soundfile as sf,sys,time
from kokoro_onnx import Kokoro
import onnxruntime as o
s=o.SessionOptions();s.intra_op_num_threads=2
k=Kokoro.from_session(o.InferenceSession('tts/kokoro.onnx',s,providers=['CPUExecutionProvider']),'tts/voices.bin')
T="He slammed the brakes on the highway, and the car behind him smashes right into his bumper. He climbs out, holding his neck and limping, because he figures whoever hits you from behind always gets the blame."
for v in sys.argv[1:]:
    t=time.time();a,sr=k.create(T,voice=v,speed=1.15,lang='en-us' if v[0]=='a' else 'en-gb');sf.write(f'tts/k_{v}.wav',a,sr);print(v,round(len(a)/sr,2),round(time.time()-t,1),flush=True)
