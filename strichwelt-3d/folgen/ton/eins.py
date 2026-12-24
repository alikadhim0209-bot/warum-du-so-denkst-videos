import certifi,asyncio,time
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts
async def h():
    for i in range(4):
        t=time.time()
        try: await edge_tts.Communicate("He wipes his mouth with the ticket and drives off.",'en-US-AndrewNeural').save('tmp_e.mp3');print('ok',round(time.time()-t,1))
        except Exception as e: print(str(e)[:100],round(time.time()-t,1))
        await asyncio.sleep(4)
asyncio.run(h())
