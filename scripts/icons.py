from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium')
    for size in [180,192,512]:
        page = browser.new_page(viewport={'width':size,'height':size})
        page.goto(Path('public/icon.svg').resolve().as_uri())
        page.screenshot(path=f'public/icon{size}.png')
    browser.close()
