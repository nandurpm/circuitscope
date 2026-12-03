from os import environ
from playwright.sync_api import sync_playwright, expect

base = environ.get('CIRCUITSCOPE_TEST_URL', 'http://127.0.0.1:8824').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get('CIRCUITSCOPE_TEST_CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 840})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '/electro/')
    page.get_by_role('link', name='Simulate a contactor').click()
    expect(page.get_by_role('heading', level=1)).to_have_text('Contactor Start/Stop Lab')

    def action(input_name):
        button = page.locator(f'[data-input="{input_name}"]')
        before = button.get_attribute('aria-pressed')
        button.press('Space')
        expect(button).to_have_attribute('aria-pressed', 'false' if before == 'true' else 'true')

    def output(on):
        expect(page.locator('#coil')).to_contain_text('On' if on else 'Off')
        expect(page.locator('#aux')).to_contain_text('Closed' if on else 'Open')

    output(False)
    action('start')
    output(True)
    action('start')
    output(True)
    action('power')
    output(False)
    action('power')
    output(False)
    action('start')
    action('power')
    output(False)
    action('power')
    output(True)
    action('stop')
    output(False)
    action('stop')
    output(True)
    action('trip')
    output(False)
    action('start')
    action('trip')
    output(False)
    assert page.locator('#events li').count() == 6
    expect(page.locator('#holding-status')).to_contain_text('Coil off')
    page.locator('#holding-reset').press('Enter')
    expect(page.locator('#events li')).to_have_count(1)
    output(False)
    for width in (320, 390, 768, 1440, 2560):
        page.set_viewport_size({'width': width, 'height': 900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), width
        assert page.locator('button[data-input]').evaluate_all('b => b.every(i => i.getBoundingClientRect().height >= 44)')
    assert page.locator('a[href="/components/contactor/"]').count() == 1
    assert page.locator('a[href="/components/push-button/"]').count() == 1
    for path in ('/components/contactor/', '/components/push-button/'):
        assert page.request.get(base + path).ok
    plain = browser.new_page(java_script_enabled=False)
    assert plain.goto(base + '/electro/contactor/').ok
    expect(plain.locator('#experiment')).to_be_hidden()
    plain.locator('summary').last.click()
    expect(plain.get_by_text('Power loss opens the holding contact.', exact=False)).to_be_visible()
    assert not errors, errors
    browser.close()
print('Contactor browser: entry link, keyboard, holding and restart cases, reset, mobile layout, and no-JS explanations passed.')
