from os import environ
from playwright.sync_api import sync_playwright, expect

base = environ.get('CIRCUITSCOPE_TEST_URL', 'http://127.0.0.1:8824').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get('CIRCUITSCOPE_TEST_CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 840})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '/electro/')
    page.get_by_role('link', name='Inspect a PCB').click()
    expect(page.get_by_role('heading', level=1)).to_have_text('PCB Identification Lab')
    assert page.url.endswith('/electro/pcb/')
    assert page.locator('.pcb-photo img').evaluate('async img=>{await img.decode();return img.naturalWidth===1400&&img.naturalHeight===972}')
    assert page.locator('.pcb-marker').count() == 6
    for i in range(1, 7):
        link = page.locator(f'.pcb-marker[href="#part-{i}"]')
        link.focus()
        link.press('Enter')
        expect(link).to_have_attribute('aria-expanded', 'true')
        expect(page.locator(f'#part-{i} summary')).to_be_focused()
        expect(page.locator(f'#part-{i} [lang="ta"]')).to_be_visible()
    for i, value in enumerate((1, 0, 2), 1):
        page.locator(f'input[name="q{i}"][value="{value}"]').check()
    page.get_by_role('button', name='Check answers').click()
    expect(page.locator('#pcb-score')).to_contain_text('Score: 3 of 3. Read the answer explanations to review.')
    expect(page.locator('#pcb-score [lang=ta]')).to_contain_text('மதிப்பெண்: 3-ல் 3.')
    page.locator('input[name="q1"][value="0"]').check()
    page.get_by_role('button', name='Check answers').click()
    expect(page.locator('#pcb-score')).to_contain_text('Score: 2 of 3.')
    page.get_by_role('button', name='Reset answers').click()
    expect(page.locator('#pcb-score')).to_be_empty()
    assert page.locator('#pcb-quiz input:checked').count() == 0
    page.get_by_role('link', name='Identify a PCB part with the parts list').click()
    assert page.url.endswith('#part-identification')
    part_id = page.locator('#part-identification')
    expect(part_id.get_by_role('heading', name='Identify PCB parts from markings and the parts list', exact=False)).to_be_visible()
    image = part_id.locator('figure img')
    assert image.evaluate('async i=>{await i.decode();return i.naturalWidth===1024 && i.naturalHeight===800}')
    expect(part_id.get_by_role('link', name='Open the full surface-mount PCB reference photo')).to_have_attribute('href', 'smt-part-id.webp')
    response = page.request.get(base + '/electro/pcb/smt-part-id.webp')
    assert response.ok and response.headers['content-type'].startswith('image/webp')
    image_bytes = response.body()
    assert image_bytes[:4] == b'RIFF' and image_bytes[8:16] == b'WEBPVP8 '
    assert int.from_bytes(image_bytes[16:20], 'little') + 20 in (len(image_bytes), len(image_bytes) - 1)
    expect(part_id.locator('figcaption')).to_contain_text('John Fader')
    assert part_id.locator('figcaption').evaluate('e=>getComputedStyle(e).display==="block"')
    expect(part_id.locator('figcaption').get_by_role('link', name='CC BY-SA 3.0')).to_have_attribute('href', 'https://creativecommons.org/licenses/by-sa/3.0/')
    expect(part_id.get_by_text('Fictional records:', exact=True)).to_be_visible()
    resistor = int('103'[:2]) * 10**int('103'[-1]) // 1000
    capacitor = 10000 // 1000
    for label, answer in [('Show R17 answer', f'{resistor} kΩ.'), ('Show C24 answer', f'10,000 pF = {capacitor} nF; 50 V DC.'), ('Show unmarked-part answer', 'Record its location, shape and any nearby reference.')]:
        detail = part_id.locator('details').filter(has_text=label)
        expect(detail.locator('p:not([lang])').get_by_text(answer, exact=True)).to_be_hidden()
        detail.locator('summary').press('Enter')
        expect(detail.locator('p:not([lang])').get_by_text(answer, exact=True)).to_be_visible()
        expect(detail.locator('p[lang=ta]')).to_be_visible()
    expect(part_id.get_by_role('link', name='Resistor profile')).to_have_attribute('href','/components/resistor/')
    expect(part_id.get_by_role('link', name='Capacitor profile')).to_have_attribute('href','/components/capacitor/')
    part_id.get_by_role('link', name='Continue to solder inspection').click()
    assert page.url.endswith('#solder-inspection')
    expect(page.get_by_role('heading', name='PCB solder inspection practice')).to_be_visible()
    assert page.url.endswith('#solder-inspection')
    assert page.locator('.pcb-defect-grid img').evaluate_all('async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>[i.naturalWidth,i.naturalHeight])}') == [[497,286],[833,520],[1000,900]]
    expect(page.locator('.pcb-defect-grid [lang="ta"]')).to_have_count(3)
    for name, value in [('bridge', 1), ('lift', 0), ('crack', 1)]:
        page.locator(f'#solder-quiz input[name="{name}"][value="{value}"]').check()
    page.get_by_role('button', name='Check solder answers').click()
    expect(page.locator('#solder-score')).to_contain_text('Score: 3 of 3.')
    expect(page.locator('#pcb-score')).to_be_empty()
    page.locator('#solder-quiz input[name="crack"][value="0"]').check()
    expect(page.locator('#solder-score')).to_be_empty()
    page.get_by_role('button', name='Check solder answers').click()
    expect(page.locator('#solder-score')).to_contain_text('Score: 2 of 3.')
    expect(page.locator('#solder-score [lang=ta]')).to_contain_text('மதிப்பெண்: 3-ல் 2.')
    page.get_by_role('button', name='Reset solder answers').click()
    expect(page.locator('#solder-score')).to_be_empty()
    assert page.locator('#solder-quiz input:checked').count() == 0
    page.get_by_role('link', name='Compare PCB decoupling loops', exact=True).click()
    assert page.url.endswith('#decoupling-layout')
    decoupling = page.locator('#decoupling-layout')
    expect(decoupling.get_by_role('heading', name='PCB decoupling: compare two current loops')).to_be_visible()
    expect(decoupling.get_by_role('img', name='A. Compact outward and return paths')).to_be_visible()
    expect(decoupling.get_by_role('img', name='B. Compact supply leg with a detouring return')).to_be_visible()
    expect(decoupling.get_by_role('rowheader', name='A. Compact loop')).to_be_visible()
    expect(decoupling.get_by_role('row', name='A. Compact loop 2 nH 2 mV')).to_be_visible()
    expect(decoupling.get_by_role('row', name='B. Return detour 20 nH 20 mV')).to_be_visible()
    expect(decoupling.get_by_text('an ideal 100 nF capacitor', exact=False)).to_contain_text('loses 10 mV')
    assert decoupling.get_by_role('link', name='Capacitor profile').get_attribute('href') == '/components/capacitor/'
    reveal = decoupling.locator('summary')
    expect(decoupling.get_by_text('B, the return-detour example.', exact=True)).to_be_hidden()
    reveal.press('Enter')
    expect(decoupling.get_by_text('B, the return-detour example.', exact=True)).to_be_visible()
    expect(decoupling.locator('details [lang=ta]').last).to_be_visible()
    for quiz, choices in [('#pcb-quiz', 9), ('#solder-quiz', 6)]:
        expect(page.locator(f'{quiz} legend [lang=ta]')).to_have_count(3)
        expect(page.locator(f'{quiz} label [lang=ta]')).to_have_count(choices)
        expect(page.locator(f'{quiz} button [lang=ta]')).to_have_count(2)
    for width in (320, 360, 390, 768, 1440, 2560):
        page.set_viewport_size({'width': width, 'height': 900})
        assert page.goto(base + '/electro/pcb/').status == 200
        expect(page.locator('.pcb-marker')).to_have_count(6)
        for card in page.locator('.pcb-loop-grid figure').all():
            assert card.evaluate('card=>card.scrollWidth <= card.clientWidth + 1'), width
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), width
        assert page.locator('#part-identification').evaluate('section=>section.scrollWidth <= section.clientWidth + 1'), width
        assert page.locator('.pcb-part-id-photo img').evaluate('img=>{const r=img.getBoundingClientRect();return Math.abs(r.width * 800/1024 - r.height)<1}'), width
        assert page.locator('.pcb-marker').evaluate_all('markers => markers.every(a => a.getBoundingClientRect().width >= 44)')
        # All circles remain separated, and the nearest pair receives real clicks
        # at points just inside each circle on the sides facing one another.
        geometry = page.locator('.pcb-marker').evaluate_all('''markers => {
            markers[0].scrollIntoView({block: 'center', behavior: 'instant'});
            return markers.map(marker => {
                const {x, y, width, height} = marker.getBoundingClientRect();
                return [x + width / 2, y + height / 2, width / 2];
            });
        }''')
        for i, (x, y, radius) in enumerate(geometry):
            for u, v, other in geometry[i+1:]:
                assert (x-u)**2 + (y-v)**2 >= (radius+other)**2, (width, geometry)
        if width <= 390:
            leader = page.locator('.pcb-reset-leader')
            if width <= 360:
                expect(leader).to_be_visible()
            else:
                expect(leader).to_be_hidden()
            for i, j in ((0, 1), (1, 0)):
                cx, cy = page.locator('.pcb-marker').first.evaluate('''a => {
                    a.scrollIntoView({block: 'center', behavior: 'instant'});
                    const r = a.getBoundingClientRect();
                    return [r.x + r.width/2, r.y + r.height/2];
                }''')
                dx, dy = cx - geometry[0][0], cy - geometry[0][1]
                x, y, radius = geometry[i]
                u, v, _ = geometry[j]
                factor = (radius - 1) / ((u-x)**2 + (v-y)**2)**.5
                page.mouse.click(x + dx + (u-x)*factor, y + dy + (v-y)*factor)
                expect(page.locator(f'#part-{i+1} summary')).to_be_focused()
    plain = browser.new_page(java_script_enabled=False, reduced_motion='reduce')
    plain.goto(base + '/electro/pcb/')
    plain.get_by_text('1. Reset push button', exact=True).filter(visible=True).last.click()
    expect(plain.get_by_text('The small push button', exact=False)).to_be_visible()
    plain.locator('#pcb-answers summary').click()
    expect(plain.get_by_text('Record visual evidence', exact=False)).to_be_visible()
    plain.locator('#solder-inspection details summary').click()
    expect(plain.get_by_text('Some adjacent pins are intentionally joined', exact=False)).to_be_visible()
    expect(plain.locator('#pcb-answers li [lang=ta]')).to_have_count(3)
    expect(plain.locator('#solder-inspection details li [lang=ta]')).to_have_count(3)
    expect(plain.locator('#pcb-answers li [lang=ta]').first).to_be_visible()
    expect(plain.locator('#solder-inspection details li [lang=ta]').first).to_be_visible()
    plain.get_by_role('link', name='Compare PCB decoupling loops', exact=True).click()
    plain.locator('#decoupling-layout summary').press('Enter')
    expect(plain.locator('#decoupling-layout details p[lang=ta]')).to_be_visible()
    plain.get_by_role('link', name='Identify a PCB part with the parts list').click()
    plain.locator('#part-identification details summary').first.press('Enter')
    expect(plain.locator('#part-identification details p[lang=ta]').first).to_be_visible()
    # Native textareas and answer disclosure remain usable with JS disabled.
    plain.set_viewport_size({'width': 320, 'height': 840})
    plain.goto(base + '/electro/pcb/#solder-inspection')
    plain.get_by_role('link', name='Open the four-case inspection worksheet').press('Enter')
    assert plain.url.endswith('#inspection-worksheet')
    worksheet = plain.get_by_role('region', name='PCB inspection worksheet', exact=False)
    expect(worksheet.get_by_role('group', name='Case', exact=False)).to_have_count(4)
    expect(worksheet.get_by_role('textbox')).to_have_count(12)
    case_a = worksheet.get_by_role('group', name='Case A', exact=False)
    evidence = case_a.get_by_role('textbox', name='Visible evidence', exact=False)
    evidence.fill('A thin line spans two pads.')
    expect(evidence).to_have_value('A thin line spans two pads.')
    evidence.press('Tab')
    expect(case_a.get_by_role('textbox', name='Still uncertain', exact=False)).to_be_focused()
    assert worksheet.locator('form, script, textarea[name]').count() == 0
    answers = worksheet.locator('details')
    expect(answers.locator('ol')).to_be_hidden()
    answers.locator('summary').press('Enter')
    expect(answers.locator('li p[lang=ta]')).to_have_count(4)
    expect(answers.locator('li p[lang=ta]').last).to_be_visible()
    for width in (320, 390, 768, 1440):
        plain.set_viewport_size({'width': width, 'height': 840})
        assert worksheet.evaluate('section=>section.scrollWidth <= section.clientWidth + 1'), width
    worksheet.get_by_role('link', name='Revisit the solder close-ups').press('Enter')
    assert plain.url.endswith('#solder-inspection')
    assert not errors, errors
    bead = browser.new_page(java_script_enabled=False, viewport={'width': 320, 'height': 760})
    bead.goto(base + '/electro/pcb/#part-identification')
    bead.get_by_role('link', name='Try the ferrite bead exercise').press('Enter')
    assert bead.url.endswith('#ferrite-bead-impedance')
    lesson = bead.get_by_role('region', name='Ferrite bead: DC drop or noise impedance?', exact=False)
    assert lesson.evaluate('section=>section.scrollWidth <= section.clientWidth + 1')
    answer = lesson.get_by_text('0.014 V (14 mV)', exact=False)
    expect(answer).to_be_hidden()
    lesson.get_by_text('Reveal ferrite bead answer', exact=False).press('Enter')
    expect(answer).to_be_visible()
    expect(lesson.locator('p[lang="ta"]')).to_have_count(3)
    lesson.get_by_role('link', name='Chip ferrite bead profile').press('Enter')
    assert bead.url.endswith('/components/ferrite-bead/')
    browser.close()
print('PCB identification QA passed: six widths, image, separated pointer and keyboard hotspots, bilingual scoring/reset, part-ID photo and keyboard answers, decoupling diagrams and keyboard reveal, no-JS fallback, and the keyboard-accessible bilingual worksheet.')
