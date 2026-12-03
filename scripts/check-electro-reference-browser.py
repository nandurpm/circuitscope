"""Check the public lab with the legacy asset host unavailable."""
from os import environ
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright
base = environ.get('CIRCUITSCOPE_TEST_URL', 'http://127.0.0.1:8824').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get('CIRCUITSCOPE_TEST_CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 850})
    blocked, paths, errors = [], [], []
    page.route('https://raw.githubusercontent.com/**', lambda route: (blocked.append(route.request.url), route.abort()))
    page.on('response', lambda response: paths.append((urlparse(response.url).path, response.status)))
    page.on('pageerror', lambda error: errors.append(str(error)))
    detail = page.locator('#lab-detail')
    page.goto(base + '/electro/#tools/calculators/c4')
    expect(detail.locator('.lab-output')).to_be_visible()
    detail_data = ('pages.json', 'modules.json', 'component_guides.json')
    assert not any(path.endswith(detail_data) for path, _ in paths), paths
    page.goto(base + '/electro/#tools/pinouts/p1')
    expect(detail.locator('#detail-title')).to_have_text('USB port')
    detail.get_by_text('USB 1.x/2.0', exact=True).click()
    expect(detail.get_by_role('cell', name='VCC', exact=True).first).to_be_visible()
    expect(detail.locator('svg.lab-pinout').first).to_be_visible()
    detail.get_by_role('button', name='Bookmark', exact=True).click()
    page.get_by_role('link', name='Favorites', exact=True).click()
    page.get_by_role('link', name='USB port', exact=False).click()
    expect(detail.get_by_role('button', name='Bookmarked', exact=True)).to_be_visible()
    page.goto(base + '/electro/#tools/parts/m1')
    detail.get_by_label('Filter database by part or family').fill('NE555')
    expect(detail.get_by_role('status')).to_have_text('1 of 36 records')
    detail.locator('summary').filter(has_text='NE555').click()
    expect(detail.get_by_role('table')).to_be_visible()
    page.goto(base + '/electro/#learn/components/component-axial_resistor')
    expect(detail.locator('#detail-title')).to_have_text('Axial Resistor')
    expect(detail.get_by_role('heading', name='Principle', exact=True)).to_be_visible()
    expect(detail.get_by_role('heading', name='Testing notes', exact=True)).to_be_visible()
    detail.get_by_role('img', name='Illustrative rendering of Axial Resistor').scroll_into_view_if_needed()
    page.goto(base + '/electro/#tools/simulations/h-bridge-logic')
    expect(detail.locator('.circuit-metrics')).to_be_visible()
    for name in (*detail_data, 'components.json'):
        assert ('/electro/reference-data/' + name, 200) in paths, (name, paths)
    assert all(url.endswith('.png') for url in blocked), blocked
    assert not errors, errors
    browser.close()
print('Reference tables, schematics, parts search, component guides, bookmarks and Lab tools passed with legacy host blocked.')
