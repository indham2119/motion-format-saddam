#!/usr/bin/env python3
"""render.py scene.html out.mp4 --fps 30 --w 1080 --h 1920 [--audio vo.mp3]
scene.html harus punya window.DURATION (detik) dan window.renderFrame(t)."""
import argparse, asyncio, subprocess, os, glob
from playwright.async_api import async_playwright
p=argparse.ArgumentParser();p.add_argument('html');p.add_argument('out')
p.add_argument('--fps',type=int,default=30);p.add_argument('--w',type=int,default=1080);p.add_argument('--h',type=int,default=1920)
p.add_argument('--audio');p.add_argument('--mblur',type=int,default=1,help='motion blur: jumlah sub-frame per frame (2-4)');a=p.parse_args()
async def main():
    async with async_playwright() as pw:
        exe=(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome') or [None])[0]
        b=await pw.chromium.launch(executable_path=exe,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':a.w,'height':a.h})
        await pg.goto('file://'+os.path.abspath(a.html)); await pg.wait_for_function('window.renderFrame&&window.DURATION')
        await pg.evaluate('document.fonts.ready')
        dur=await pg.evaluate('window.DURATION'); M=max(1,a.mblur); n=int(dur*a.fps)*M
        cmd=['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(a.fps*M),'-i','-']
        if a.audio: cmd+=['-i',a.audio,'-af','apad','-c:a','aac','-b:a','192k','-t',f'{dur:.3f}']
        cmd+=(['-vf',f'tmix=frames={M},framestep={M}'] if M>1 else [])+['-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',a.out]
        ff=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        for i in range(n):
            await pg.evaluate(f'window.renderFrame({i/(a.fps*M)})')
            ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close(); ff.wait(); await b.close(); print('OK',a.out,n,'frames')
asyncio.run(main())
