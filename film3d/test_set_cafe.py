"""python3 test_set_cafe.py <variant> <cam|all> [spp=16] [w=540] [h=960] [who=1] [out=out/cafe] [exp=]  : establishing shot and one view per mark; stand-in people for scale"""
import sys, os; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT+'/lib')
from settest import run
if __name__ == '__main__': import set_cafe; run(set_cafe, 'cafe', sys.argv[1:], ROOT)
