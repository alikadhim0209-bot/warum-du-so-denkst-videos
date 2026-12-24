"""Wie plan.py, aber mit eigenen Kuerzeln (Marco = A, Miriam = M). Aufruf: python3 plan-klassentreffen.py <build>"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.argv = [H + '/plan.py', sys.argv[1], 'klassentreffen']; __file__ = H + '/plan.py'
q = open(__file__).read(); n = q.replace("key = f'{n[0].upper()}{i}' if n in Z", "key = f'{BUCH.KUERZEL[n]}{i}' if n in Z"); assert n != q; exec(compile(n, __file__, 'exec'))
