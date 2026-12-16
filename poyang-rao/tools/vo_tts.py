import asyncio, sys, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
import edge_tts.communicate as C
if hasattr(C, "certifi"): C.certifi.where = certifi.where
async def main():
    for line in open("lines.txt", encoding="utf-8"):
        i, t = line.strip().split("|")
        c = edge_tts.Communicate(t, "zh-CN-YunjianNeural", rate="-10%", pitch="-2Hz")
        await c.save(f"{i}.mp3")
asyncio.run(main())
