"""Run after npm run build and npm start. Requires Python Playwright and Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
base=os.getenv('APP_URL','http://localhost:8000')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=browser.new_page()
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base)
    find=page.locator
    def visit(name):
        find('nav a[href="#'+name+'"]').click()
        find('nav a[aria-current][href="#'+name+'"]').wait_for()
    assert 'Making free food as easy to find as a restaurant.' in find('h1').first.inner_text().replace('\n',' ')
    assert 'github.com/salonestudiosllc' in find('footer a').get_attribute('href')
    for width in (390,1366):
        page.set_viewport_size({'width':width,'height':850})
        for lang in ('es','tl','vi','zh-Hans','en'):
            find('#lang').select_option(lang)
            assert find('html').get_attribute('lang')==lang
            for name in ('home','sources','about','college','plan','directory'):
                visit(name)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,lang,name)
                if name=='sources':
                    assert find('a[href="https://www.findhelp.org/"]').count()==1
                if name=='college':
                    assert find('#cards article').count()==41
                    find('#school').select_option('Community college')
                    assert find('#cards article').count()==14
                    find('#school').select_option('University')
                    assert find('#cards article').count()==26
                    find('#region').select_option('Argentina')
                    assert 'La Plata' in find('#cards').inner_text()
                    find('#reset').click()
                    assert 'Viking Vault' in find('#cards').inner_text()
                if name=='directory':
                    assert find('#cards article').count()==49
                    find('#ask').fill(find('#ask').get_attribute('placeholder'))
                    assert find('#cards article').count()==23,(lang,find('#matches').inner_text())
            print(width,lang,find('#catalog h1').inner_text())
    find('#ask').fill('noSuchItem')
    assert not find('#cards article').count()
    find('#reset').click()
    find('#region').select_option('USA')
    find('#type').select_option('Nutrition')
    assert find('#cards article').count()==1 and 'WIC' in find('#cards').inner_text()
    visit('college')
    find('[data-action=fav]').first.click()
    find('[data-action=add]').first.click()
    visit('plan')
    find('[data-field=step]').first.select_option('1')
    find('[data-field=date]').first.fill('2027-02-01')
    page.reload()
    find("nav a").first.wait_for()
    assert find('[data-field=date]').first.input_value()=='2027-02-01'
    assert find('[data-field=step]').first.input_value()=='1'
    assert find('[data-action=fav]').first.get_attribute('aria-pressed')=='true'
    page.evaluate('window.print=()=>window.didPrint=true')
    find('#print').click()
    assert page.evaluate('window.didPrint')
    pdf=page.pdf()
    assert pdf.startswith(b'%PDF')
    Path('dist/server/plan-test.pdf').write_bytes(pdf)
    find('[data-action=remove]').first.click()
    assert find('#cards article').count()==1
    visit('home')
    find('#location').fill('123')
    find('#location-form button').first.click()
    assert 'five-digit' in find('#status').inner_text()
    if os.getenv('LIVE'):
        find('#radius').select_option('25')
        find('#location').fill('90804')
        find('#location-form button').first.click()
        find('#results article').first.wait_for(timeout=31000)
        assert '25 mi' in find('#count').inner_text()
        print('Live',find('#count').inner_text())
        find('[data-save]').first.click()
        find('#saved').click()
        assert find('#results article').count()==1
        page.reload()
        find("nav a").first.wait_for()
        find('#saved').click()
        assert find('#results article').count()==1
    page.context.set_offline(True)
    page=browser.new_page(offline=True)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(Path('dist/server/offline.html').read_text())
    find=page.locator
    find('nav a').first.wait_for()
    find('#lang').select_option('es')
    find('#lang').select_option('en')
    assert find('#location-form').is_hidden()
    visit('directory')
    find('#ask').fill('LBCC')
    assert find('#cards article').count()==1
    find('[data-action=add]').click()
    visit('plan')
    assert 'Viking Vault' in find('#cards').inner_text()
    assert not errors,errors
    print('PASS browser, storage, PDF and offline')
