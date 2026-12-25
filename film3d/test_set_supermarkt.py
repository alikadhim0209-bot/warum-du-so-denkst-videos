"""python3 test_set_supermarkt.py <variant> <cam|all> [spp=16] [w=540] [h=960] [who=1] [out=out/supermarkt] [exp=]  : establishing shot and one view per mark; stand-in people for scale"""
import sys, os; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT+'/lib')
from settest import run
if __name__ == '__main__': import set_supermarkt; run(set_supermarkt, 'supermarkt', sys.argv[1:], ROOT)
