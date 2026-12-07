from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from os import environ
base=environ.get('CIRCUITSCOPE_TEST_URL','http://127.0.0.1:8824').rstrip('/')
out=Path(environ['CIRCUITSCOPE_QA_SCREENSHOTS']) if environ.get('CIRCUITSCOPE_QA_SCREENSHOTS') else None
if out: out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=environ.get('CIRCUITSCOPE_TEST_CHROMIUM'),args=['--no-sandbox'])
  page=b.new_page(viewport={'width':1440,'height':1050})
  bad=[]
  page.on('pageerror',lambda ex:bad.append(str(ex)))
  page.goto(base+'/components/');expect(page.locator('.component-card:visible')).to_have_count(61)
  if out: page.screenshot(path=out/'component-library-desktop.png')
  page.locator('#query').fill('fixed resistor');expect(page.locator('.component-card:visible')).to_have_count(1)
  page.locator('#query').fill('RCD');expect(page.locator('.component-card:visible')).to_have_count(2)
  page.get_by_role('button',name='Reset filters').click();expect(page.locator('.component-card:visible')).to_have_count(61)
  page.locator('#category').select_option('11')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','buck-converter')
  page.locator('#query').fill('பக் கன்வெர்டர்')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','buck-converter')
  page.get_by_role('button',name='Reset filters').click()
  page.locator('#category').select_option('3');expect(page.locator('.component-card:visible')).to_have_count(5)
  page.locator('#query').fill('மோட்டார் மிகைச்சுமை ரிலே')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','thermal-overload-relay')
  for query in ('HRC fuse', 'உயர் துண்டிப்புத் திறன் ஃபியூஸ்', '80NHG1B'):
    page.locator('#query').fill(query)
    expect(page.locator('.component-card:visible')).to_have_count(1)
    expect(page.locator('.component-card:visible')).to_have_attribute('data-id','hrc-fuse')
  page.get_by_role('link',name='High rupturing capacity fuse (HRC fuse)',exact=True).click()
  expect(page.locator('h1')).to_have_text('High rupturing capacity fuse (HRC fuse)')
  expect(page.locator('.detail-hero [lang=ta]')).to_contain_text('120 kA')
  expect(page.locator('figcaption')).to_contain_text('Jjeka')
  expect(page.locator('figcaption').get_by_role('link',name='CC0 1.0')).to_have_attribute('href','https://creativecommons.org/publicdomain/zero/1.0/')
  page.get_by_role('link',name='Cartridge fuse',exact=True).click()
  expect(page.locator('h1')).to_have_text('Cartridge fuse')
  expect(page.get_by_role('link',name='High rupturing capacity fuse (HRC fuse)',exact=True)).to_have_attribute('href','/components/hrc-fuse/')
  page.goto(base+'/components/')
  page.locator('#category').select_option('3')
  page.locator('#query').fill('')
  page.locator('#subcategory').select_option('Residual-current protection');expect(page.locator('.component-card:visible')).to_have_count(2)
  page.locator('#level').select_option('Beginner');expect(page.locator('#results')).to_contain_text('No matching')
  page.get_by_role('button',name='Reset filters').click()
  page.locator('#category').select_option('2')
  assert not page.locator('#subcategory option[value="Proximity and magnetic sensing"]').evaluate('el => el.hidden')
  page.locator('#subcategory').select_option('Proximity and magnetic sensing')
  expect(page.locator('.component-card:visible')).to_have_count(1)
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','hall-effect-sensor')
  page.locator('#category').select_option('8')
  assert not page.locator('#subcategory option[value="Proximity and magnetic sensing"]').evaluate('el => el.hidden')
  page.locator('#subcategory').select_option('Proximity and magnetic sensing')
  expect(page.locator('.component-card:visible')).to_have_count(3)
  assert set(page.locator('.component-card:visible').evaluate_all('cards=>cards.map(x=>x.dataset.id)')) == {'hall-effect-sensor','reed-switch','inductive-proximity-sensor'}
  page.locator('#query').fill('ஹால் விளைவு')
  expect(page.locator('.component-card:visible')).to_have_count(1)
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','hall-effect-sensor')
  page.get_by_role('link',name='Hall-effect sensor',exact=True).click()
  assert page.url.endswith('/components/hall-effect-sensor/')
  expect(page.locator('link[rel="canonical"]')).to_have_attribute('href','https://circuitscope.pages.dev/components/hall-effect-sensor/')
  page.goto(base+'/components/')
  page.locator('#category').select_option('13')
  page.locator('#subcategory').select_option('Microcontroller development boards')
  expect(page.locator('.component-card:visible')).to_have_count(2)
  page.locator('#query').fill('ESP32-S3 N16R8')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','esp32')
  page.locator('#query').fill('ஈஎஸ்பி32')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','esp32')
  page.get_by_role('link',name='ESP32 development boards',exact=True).click()
  expect(page.locator('[data-inventory-supplement="ESP32-S3 N16R8"]')).to_contain_text('16 MB flash, 8 MB PSRAM')
  expect(page.locator('[data-inventory-supplement] p[lang="ta"]')).to_be_visible()
  page.get_by_role('link',name='Learn how an ideal ADC counts voltage',exact=True).click()
  assert page.url.endswith('#tools/simulations/adc-quantization')
  expect(page.locator('.circuit-metrics')).to_be_visible()
  page.goto(base+'/components/')
  page.locator('#layout').select_option('list');expect(page.locator('#component-grid')).to_have_class('component-grid list-view')
  page.get_by_role('button',name='Bookmark Resistor').click()
  page.reload();page.locator('#saved-only').check();expect(page.locator('.component-card:visible')).to_have_count(1)
  page.get_by_role('link',name='Resistor',exact=True).click()
  expect(page.locator('h1')).to_have_text('Resistor')
  page.locator('#photo-open').click()
  expect(page.locator('#photo-dialog')).to_be_visible()
  page.locator('#photo-zoom').click();expect(page.locator('#photo-zoom')).to_have_attribute('aria-pressed','true')
  page.keyboard.press('Escape');expect(page.locator('#photo-dialog')).not_to_be_visible()
  page.get_by_role('link',name='Component Library').last.click()
  expect(page.locator('#recent-list')).to_contain_text('Resistor')
  page.locator('#query').fill('IRF630');expect(page.locator('.component-card:visible')).to_have_count(1)
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','mosfet')
  page.locator('#query').fill('NE555');expect(page.locator('.component-card:visible')).to_have_attribute('data-id','timer-555')
  page.locator('#query').fill('MC74HC14');expect(page.locator('.component-card:visible')).to_have_attribute('data-id','schmitt-trigger')
  for term,topic in [('1N5819','schottky-diode'),('BPW34','photodiode'),('வாரிஸ்டர்','varistor')]:
    page.locator('#query').fill(term)
    expect(page.locator('.component-card:visible')).to_have_count(1)
    expect(page.locator('.component-card:visible')).to_have_attribute('data-id',topic)
  page.get_by_role('button',name='Reset filters').click()
  for label, ids_expected in [
      ('Arduino UNO R3 vs ESP32',['arduino-uno','esp32']),
      ('Inductor vs Transformer',['inductor','transformer']),
      ('BJT vs MOSFET vs regulator',['bjt','mosfet','voltage-regulator']),
      ('Diode vs Zener',['diode','zener-diode']),
      ('PN diode vs Schottky vs Zener',['diode','schottky-diode','zener-diode']),
      ('Inductive vs reed vs Hall-effect',['inductive-proximity-sensor','reed-switch','hall-effect-sensor']),
      ('LDR vs NTC vs potentiometer',['ldr','ntc-thermistor','potentiometer']),
      ('Toggle vs push button vs contactor',['toggle-switch','push-button','contactor']),
      ('DMM vs clamp meter vs oscilloscope',['digital-multimeter','clamp-meter','oscilloscope']),
      ('555 vs Schmitt trigger vs crystal oscillator',['timer-555','schmitt-trigger','crystal-oscillator']),
      ('MCB vs RCCB vs RCBO',['mcb','rccb','rcbo']),
      ('Stripper vs cutter vs crimper',['wire-stripper','cable-cutter','crimping-tool']),
      ('PLC vs HMI vs VFD',['plc','hmi','vfd']),
      ('Round lug vs ferrule vs cable gland',['round-lug','bootlace-ferrule','cable-gland']),
  ]:
    page.get_by_role('button',name=label,exact=True).click()
    expect(page.locator('#compare-dialog')).to_be_visible()
    assert page.locator('table thead th a').evaluate_all("xs => xs.map(e=>e.href.split('/').at(-2))")==ids_expected
    page.keyboard.press('Escape')
  page.get_by_role('button',name='RCCB vs RCBO',exact=True).click()
  expect(page.locator('#compare-dialog')).to_be_visible()
  expect(page.locator('table thead th')).to_have_count(3)
  page.keyboard.press('Escape')
  page.locator('[data-id="resistor"] [data-compare]').check()
  page.get_by_role('button',name='Compare (3/3)').click()
  expect(page.locator('table thead th')).to_have_count(4);page.keyboard.press('Escape')
  page.locator('#category').select_option('6')
  expect(page.locator('.component-card:visible')).to_have_count(3)
  page.locator('#query').fill('கிரிம்பிங் கருவி')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','crimping-tool')
  page.get_by_role('button',name='Reset filters').click()
  page.locator('#category').select_option('7')
  expect(page.locator('.component-card:visible')).to_have_count(3)
  page.locator('#query').fill('VVVF')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','vfd')
  page.get_by_role('button',name='Reset filters').click()
  page.locator('#category').select_option('10')
  expect(page.locator('.component-card:visible')).to_have_count(4)
  page.locator('#query').fill('கேபிள் கிளாண்ட்')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','cable-gland')
  page.get_by_role('button',name='Reset filters').click()
  ids=page.locator('.component-card').evaluate_all('cards => cards.map(x=>x.dataset.id)')
  for slug in ids:
    assert page.goto(base+'/components/'+slug+'/').status==200
    assert page.locator('#photo-open img').evaluate('async img => {await img.decode();return img.naturalWidth>0;}')
    if slug=='zener-diode':
      expect(page.get_by_role('link',name='CC BY 2.0',exact=True)).to_have_attribute('href','https://creativecommons.org/licenses/by/2.0/')
  for topic, label, simulation in [
      ('resistor','Loaded voltage divider','loaded-divider'),
      ('capacitor','RC charging and discharging','rc-step'),
      ('led','PWM LED dimming','pwm-led-dimming'),
      ('bridge-rectifier','Full-wave bridge rectifier','bridge-rectifier'),
      ('push-button','Switch bounce and debounce','switch-debounce'),
      ('brushed-dc-motor','H-bridge direction, coast and brake','h-bridge-logic'),
      ('reed-switch','Switch bounce and debounce (generic contact model)','switch-debounce'),
  ]:
    page.goto(base+'/components/'+topic+'/')
    page.get_by_role('link',name=label,exact=True).click()
    expect(page.locator('#detail-title')).to_have_text(label.replace(' (generic contact model)',''))
    expect(page.locator('.circuit-metrics')).to_be_visible()
    assert page.url.endswith('#tools/simulations/'+simulation)
  page.goto(base+'/components/capacitor/')
  page.get_by_role('link',name='Compare PCB decoupling loops',exact=True).click()
  assert page.url.endswith('/electro/pcb/#decoupling-layout')
  expect(page.locator('#decoupling-layout')).to_be_visible()
  page.goto(base+'/components/digital-multimeter/')
  page.get_by_role('link',name='Virtual multimeter',exact=True).click()
  expect(page.get_by_text('Virtual multimeter · simulation only')).to_be_visible()
  assert page.url.endswith('#learn/lessons/multimeter')
  page.goto(base+'/components/')
  for term in ('kWh meter', 'மின் ஆற்றல் மீட்டர்', 'Secure Elite 440'):
    page.locator('#query').fill(term)
    expect(page.locator('.component-card:visible')).to_have_count(1)
    expect(page.locator('.component-card:visible')).to_have_attribute('data-id','energy-meter')
  page.get_by_role('link',name='Electrical energy meter',exact=True).click()
  expect(page.locator('h1')).to_have_text('Electrical energy meter')
  expect(page.locator('figcaption')).to_contain_text('Mamlik')
  expect(page.get_by_role('region',name='Compare power factor and energy').locator('[lang=ta]')).to_contain_text('1.20 kWh')
  for label, href in [
      ('AC Power calculator','/electro/#tools/calculators/c21'),
      ('Energy consumption utility','/electro/#tools/utilities/util-energy'),
  ]:
    expect(page.get_by_role('link',name=label,exact=True)).to_have_attribute('href',href)
  page.get_by_role('link',name='AC Power calculator',exact=True).click()
  expect(page.locator('#detail-title')).to_have_text('Power Calculator')
  page.locator('form select').select_option(label='Three phase from kW')
  page.get_by_label('RMS voltage (line-line for 3φ) (V)',exact=True).fill('400')
  page.get_by_label('Active power (kW)',exact=True).fill('2.4')
  page.get_by_label('Power factor',exact=True).fill('0.80')
  expect(page.locator('.lab-output')).to_contain_text('Apparent power: 3 kVA')
  expect(page.locator('.lab-output')).to_contain_text('Current: 4.33013 A')
  page.get_by_label('Power factor',exact=True).fill('1.00')
  expect(page.locator('.lab-output')).to_contain_text('Current: 3.4641 A')
  expect(page.locator('.lab-output')).to_contain_text('Active power: 2.4 kW')
  page.goto(base+'/components/energy-meter/')
  page.get_by_role('link',name='Energy consumption utility',exact=True).click()
  expect(page.locator('#detail-title')).to_have_text('Energy consumption')
  page.get_by_label('Power (W)',exact=True).fill('2400')
  page.get_by_label('Time (h)',exact=True).fill('0.5')
  page.get_by_label('Price per kWh',exact=True).fill('0')
  page.get_by_role('button',name='Calculate',exact=True).click()
  expect(page.locator('.lab-output')).to_contain_text('Energy: 1.2 kWh')
  page.goto(base+'/components/contactor/')
  page.get_by_role('link',name='Thermal overload relay',exact=True).click()
  expect(page.locator('h1')).to_have_text('Thermal overload relay')
  expect(page.locator('.detail-hero [lang=ta]')).to_be_visible()
  expect(page.locator('figcaption')).to_contain_text('Dmitry G')
  expect(page.locator('figcaption').get_by_role('link',name='CC BY-SA 3.0')).to_have_attribute('href','https://creativecommons.org/licenses/by-sa/3.0/')
  expect(page.get_by_role('link',name='Electromechanical contactor',exact=True)).to_have_attribute('href','/components/contactor/')
  page.locator('summary').press('Enter')
  expect(page.get_by_text('The coordinated short-circuit protective device has a separate job.',exact=False)).to_be_visible()
  for width in (320,390,768,1024,1440,2560):
    page.set_viewport_size({'width':width,'height':1180})
    for route in ('/','/electro/','/components/','/components/rcbo/','/components/zener-diode/','/components/thermal-overload-relay/','/components/buck-converter/','/components/hrc-fuse/','/components/energy-meter/','/components/limit-switch/','/components/operational-amplifier/','/components/comparator/'):
      assert page.goto(base+route).status==200
      assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),(width,route)
      assert page.locator('header nav a[href="/components/"]').is_visible()
      if out and width==390 and route=='/components/':page.screenshot(path=out/'component-library-mobile.png')
  page.goto(base+'/components/')
  page.locator('#query').fill('லிமிட் சுவிட்ச்')
  expect(page.locator('.component-card:visible')).to_have_attribute('data-id','limit-switch')
  page.goto(base+'/components/limit-switch/')
  expect(page.locator('h1')).to_have_text('Mechanical limit switch')
  expect(page.locator('figcaption')).to_contain_text('Mixabest')
  expect(page.locator('[aria-labelledby=lab-exercise-title] [lang=ta]')).to_be_visible()
  page.get_by_role('link',name='Switch bounce and debounce simulation',exact=True).click()
  expect(page.locator('#detail-title')).to_contain_text('Switch bounce')
  for query, ident, title, credit, license_url in (
      ('செயல்பாட்டு பெருக்கி','operational-amplifier','Operational amplifier (op-amp)','Retired electrician','https://creativecommons.org/publicdomain/zero/1.0/'),
      ('மின்னழுத்த ஒப்பீட்டுக் கருவி','comparator','Voltage comparator','Raimond Spekking','https://creativecommons.org/licenses/by-sa/4.0/')):
    page.goto(base+'/components/')
    page.locator('#category').select_option('2')
    page.locator('#subcategory').select_option('Analog signal processing')
    expect(page.locator('.component-card:visible')).to_have_count(2)
    page.locator('#query').fill(query)
    expect(page.locator('.component-card:visible')).to_have_attribute('data-id',ident)
    page.locator('.component-card:visible').get_by_role('link',name=title,exact=True).click()
    expect(page.locator('h1')).to_have_text(title)
    expect(page.locator('figcaption')).to_contain_text(credit)
    assert page.locator('figcaption a[href="'+license_url+'"]').is_visible()
    assert page.locator('#photo-open img').evaluate('img => img.complete && img.naturalWidth > 0')
    expect(page.locator('[aria-labelledby=lab-exercise-title] [lang=ta]')).to_be_visible()
  page.get_by_role('link',name='Compare thresholds in the Schmitt-trigger simulation',exact=True).click()
  expect(page.locator('#detail-title')).to_contain_text('Schmitt')
  page.goto(base+'/components/')
  page.get_by_role('button',name='Op-amp vs comparator',exact=True).click()
  expect(page.get_by_role('dialog')).to_contain_text('Operational amplifier (op-amp)')
  expect(page.get_by_role('dialog')).to_contain_text('Voltage comparator')
  assert not bad,bad
  nojs=b.new_page(java_script_enabled=False)
  nojs.goto(base+'/components/')
  expect(nojs.locator('.component-card:visible')).to_have_count(61)
  assert nojs.get_by_role('link',name='Resistor',exact=True).is_visible()
  b.close()
print('Browser QA passed: 6 widths, 12 routes, 61 decoded profile photos, catalog discovery, bookmarks, recent, compare, zoom, no JS, no page errors.')
