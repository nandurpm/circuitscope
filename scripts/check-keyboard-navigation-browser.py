"""Keyboard and narrow-viewport smoke tests for the public entry points."""
from os import environ

from playwright.sync_api import sync_playwright

BASE = environ.get("CIRCUITSCOPE_TEST_URL", "http://127.0.0.1:8824").rstrip("/")
CASES = (
    ("/", "explore"),
    ("/components/", "library-content"),
    ("/electro/#tools/simulations/vernier-caliper", "workspace"),
    ("/electro/contactor/", "contactor-lab"),
    ("/electro/pcb/", "pcb-content"),
)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=environ.get("CIRCUITSCOPE_TEST_CHROMIUM"),
        args=["--no-sandbox"],
    )
    for width in (320, 390, 1280):
        page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
        # Keep this keyboard check deterministic; public feed availability is tested separately.
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(BASE + "/") else route.abort())
        for path, target in CASES:
            page.goto(BASE + path)
            if target == "workspace":
                page.locator("#lab-nav").wait_for(state="visible")
            page.keyboard.press("Tab")
            assert page.locator(".skip:focus").count() == 1, (width, path, "skip link not focused first")
            page.keyboard.press("Enter")
            assert page.locator(f"#{target}:focus").count() == 1, (width, path, "skip target did not receive focus")
            if target == "workspace":
                assert page.evaluate("location.hash") == "#tools/simulations/vernier-caliper"
            page.keyboard.press("Tab")
            assert page.locator(f"#{target} :focus").count() == 1, (width, path, "focus left the target")
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), (width, path, "horizontal overflow")
        page.close()
    browser.close()
print("Keyboard skip links, focus continuity, and no page overflow: 5 routes × 3 widths")
