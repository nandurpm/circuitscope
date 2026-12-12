"""Exercise Ask CircuitScope locally with every API request intercepted.

Serve public/ on loopback first. Optional environment variables:
  CIRCUITSCOPE_TEST_URL       Static site URL (default: http://127.0.0.1:8824)
  CIRCUITSCOPE_TEST_CHROMIUM  Existing Chromium executable; otherwise Playwright's
"""
from os import environ
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

BASE = environ.get("CIRCUITSCOPE_TEST_URL", "http://127.0.0.1:8824").rstrip("/")
ORIGIN = urlsplit(BASE)
if (
    ORIGIN.scheme not in {"http", "https"}
    or ORIGIN.hostname not in {"localhost", "127.0.0.1", "::1"}
    or ORIGIN.username is not None
    or ORIGIN.password is not None
    or ORIGIN.path
    or ORIGIN.query
    or ORIGIN.fragment
):
    raise SystemExit("CIRCUITSCOPE_TEST_URL must be a loopback origin; never test a live service.")

QUESTION = "Show me the Schmitt trigger simulation."
SIMULATION = "/electro/#tools/simulations/schmitt-hysteresis"
TAMIL_QUESTION = "மின்தடையின் வேலை என்ன?"
MOCK_HTML = '<img src="https://invalid.example/a.png" onerror="alert(1)"> An ordinary answer.'


def network_guard(page, api_requests, errors, *, hold_api=False):
    def intercept(route):
        location = urlsplit(route.request.url)
        if (location.scheme, location.netloc) != (ORIGIN.scheme, ORIGIN.netloc):
            return route.abort()
        if location.path == "/api/ask":
            api_requests.append(route)
            if not hold_api:
                return route.abort()
            # The test fulfills this route only after observing the independent static results.
            return None
        return route.continue_()

    page.route("**/*", intercept)
    page.on("pageerror", lambda error: errors.append(str(error)))


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=environ.get("CIRCUITSCOPE_TEST_CHROMIUM"),
        args=["--no-sandbox"],
    )
    for width in (320, 375, 390, 608, 720, 1280):
        page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
        requests, errors = [], []
        network_guard(page, requests, errors)
        page.goto(BASE + "/ask/")
        page.keyboard.press("Tab")
        expect(page.locator(".skip")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#ask-content")).to_be_focused()
        page.get_by_label("Engineering question").fill(QUESTION)
        page.get_by_role("button", name="Ask CircuitScope").click()
        expect(page.locator("#ask-mode")).to_have_text("Search only")
        expect(page.locator("#ask-results").locator(f'a[href="{SIMULATION}"]')).to_be_visible()
        assert len(requests) == 1 and requests[0].request.method == "POST", (width, len(requests))
        assert requests[0].request.post_data_json == {"question": QUESTION, "format": "answer"}, width
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), width
        assert not errors, (width, errors)
        page.close()

    page = browser.new_page(viewport={"width": 390, "height": 850}, reduced_motion="reduce")
    requests, errors = [], []
    network_guard(page, requests, errors, hold_api=True)
    page.goto(BASE + "/ask/")
    field = page.get_by_label("Engineering question")
    field.fill(" ")
    page.get_by_role("button", name="Ask CircuitScope").click()
    assert not requests, "Blank input reached API"
    field.fill(QUESTION)
    page.get_by_role("button", name="Ask CircuitScope").click()
    expect(page.locator("#ask-results").locator(f'a[href="{SIMULATION}"]')).to_be_visible()
    expect(page.locator("#ask-answer-status")).to_contain_text("Looking for an AI answer")
    expect(page.locator("#ask-answer")).to_be_hidden()
    assert len(requests) == 1, len(requests)
    requests[0].fulfill(json={
        "mode": "ai",
        "answer": MOCK_HTML,
        "results": [{"url": SIMULATION}, {"url": "https://invalid.example/"}],
    })
    expect(page.locator("#ask-mode")).to_have_text("AI answer")
    expect(page.locator("#ask-answer")).to_have_text(MOCK_HTML)
    expect(page.locator('#ask-answer img, #ask-answer a, #ask-results a[href^="https:"]')).to_have_count(0)

    page.get_by_role("button", name=TAMIL_QUESTION).click()
    expect(field).to_have_value(TAMIL_QUESTION)
    page.get_by_role("button", name="Search only").click()
    expect(page.locator('#ask-results a[href="/components/resistor/"]')).to_be_visible()
    expect(page.locator("#ask-answer-status")).to_contain_text("No AI request was sent")
    expect(page.locator("#ask-answer")).to_be_hidden()
    assert len(requests) == 1, "Search-only mode must not call the API"
    assert not errors, errors

    field.fill("What is quantum physics?")
    page.get_by_role("button", name="Ask CircuitScope").click()
    expect(page.locator("#ask-results-status")).to_contain_text("No matching pages")
    assert len(requests) == 2, len(requests)
    requests[1].fulfill(json={"mode": "general-ai", "answer": MOCK_HTML, "results": []})
    expect(page.locator("#ask-mode")).to_have_text("General AI answer")
    expect(page.locator("#ask-answer-status")).to_contain_text("Not based on CircuitScope guides")
    expect(page.locator("#ask-answer")).to_have_text(MOCK_HTML)
    expect(page.locator("#ask-answer img, #ask-answer a, #ask-results a")).to_have_count(0)
    page.get_by_role("button", name="Search only").click()
    expect(page.locator("#ask-mode")).to_have_text("Search only")
    expect(page.locator("#ask-answer")).to_be_hidden()
    assert len(requests) == 2, "General questions in search-only mode must not call the API"

    field.fill("குவாண்டம் இயற்பியல் என்றால் என்ன?")
    page.get_by_label("Answer format").select_option("flowchart")
    page.get_by_role("button", name="Ask CircuitScope").click()
    expect(page.locator("#ask-results-status")).to_contain_text("No matching pages")
    assert len(requests) == 3, len(requests)
    requests[2].fulfill(json={"mode": "general-ai", "answer": "Flowchart", "results": [], "artifact": {
        "kind": "flowchart", "steps": ["முதலில் கவனி", "பிறகு அளவிடு", "முடிவை ஒப்பிடு"],
    }})
    expect(page.locator("#ask-mode")).to_have_text("General AI answer")
    expect(page.locator("#ask-artifact li")).to_have_count(3)

    page.get_by_label("Answer format").select_option("auto")
    field.fill("What is quantum physics?")
    page.get_by_role("button", name="Ask CircuitScope").click()
    expect(page.locator("#ask-answer-status")).to_contain_text("Looking for an AI answer")
    assert len(requests) == 4, len(requests)
    requests[3].fulfill(json={"mode": "general-ai", "answer": "Untrusted summary", "results": [{"url": SIMULATION}]})
    expect(page.locator("#ask-mode")).to_have_text("Search only")
    expect(page.locator("#ask-answer")).to_be_hidden()
    assert not errors, errors
    page.close()

    for kind, artifact in (
        ("table", {"kind": "table", "columns": ["Part", "Meaning"], "rows": [["A", "First"], ["B", "Second"]]}),
        ("flowchart", {"kind": "flowchart", "steps": ["Read input", "Compare thresholds", "Update output"]}),
    ):
        page = browser.new_page(viewport={"width": 320, "height": 850}, reduced_motion="reduce")
        requests, errors = [], []
        network_guard(page, requests, errors, hold_api=True)
        page.goto(BASE + "/ask/")
        page.get_by_label("Engineering question").fill(QUESTION)
        page.get_by_label("Answer format").select_option(kind)
        page.get_by_role("button", name="Ask CircuitScope").click()
        expect(page.locator("#ask-answer-status")).to_contain_text("Looking for an AI answer")
        assert len(requests) == 1 and requests[0].request.post_data_json["format"] == kind
        requests[0].fulfill(json={"mode": "ai", "answer": "Structured result", "artifact": artifact, "results": [{"url": SIMULATION}]})
        expect(page.locator("#ask-mode")).to_have_text("AI answer")
        if kind == "table":
            expect(page.locator("#ask-artifact table")).to_be_visible()
            expect(page.locator("#ask-artifact tbody tr")).to_have_count(2)
        else:
            expect(page.locator("#ask-artifact li")).to_have_count(3)
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        assert not errors, errors
        page.close()
    browser.close()

print("Ask CircuitScope browser checks passed: six widths, keyboard access, offline API, local-first results, Tamil search, blank input, safe answer text, general AI labeling, tables, and flowcharts.")
