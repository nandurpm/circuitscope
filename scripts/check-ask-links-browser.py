"""Verify that each indexed destination resolves to its real title/anchor in Chromium."""
import json
import os
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

base = os.environ.get("CIRCUITSCOPE_TEST_URL", "http://127.0.0.1:8824").rstrip("/")
public = Path(__file__).resolve().parent.parent / "public"
entries = json.loads((public / "assets/ask-index.json").read_text(encoding="utf-8"))["entries"]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CIRCUITSCOPE_TEST_CHROMIUM"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 850})
    # The guide navigation must not depend on third-party video embeds or assets.
    origin = urlparse(base).netloc
    page.route("**/*", lambda route: route.continue_() if urlparse(route.request.url).netloc == origin else route.abort())
    for entry in entries:
        url = entry["url"]
        response = page.goto(base + url, wait_until="domcontentloaded")
        assert response is None or response.status == 200, (url, response.status)
        if url.startswith("/electro/#"):
            heading = page.locator("#lab-detail #detail-title")
        elif "#solder-inspection" in url:
            heading = page.locator("#solder-inspection h2")
        elif "#part-identification" in url:
            heading = page.locator("#part-identification h2")
        elif "#decoupling-layout" in url:
            heading = page.locator("#decoupling-layout h2")
        else:
            heading = page.locator("main h1")
        expect(heading).to_have_text(entry["title"], timeout=4000)
    browser.close()
print(f"Chromium verified all {len(entries)} indexed route titles and anchors with outside network blocked.")
