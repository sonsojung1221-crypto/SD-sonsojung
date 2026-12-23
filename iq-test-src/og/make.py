import asyncio, sys, os
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # iq-test-src 폴더
html=open(D+'/og/card.html',encoding='utf-8').read().replace('/*__CHAR__*/',open(D+'/characters.js',encoding='utf-8').read())
open('/tmp/ogcard.html','w',encoding='utf-8').write(html)
OUT=sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(D), 'iq-test'); only=sys.argv[2:]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1200,'height':600})
        await pg.goto('file:///tmp/ogcard.html'); await pg.wait_for_load_state('networkidle')
        await pg.evaluate("document.fonts.ready")
        os.makedirs(OUT+'/og',exist_ok=True)
        await pg.evaluate("main()"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+'/og.png')
        iqs=[int(x) for x in only] if only else range(40,161)
        for iq in iqs:
            await pg.evaluate(f"card({iq})"); await pg.evaluate("document.fonts.ready")
            if iq in (40,) : await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/og/{iq}.png')
        await b.close()
asyncio.run(main())
