import {expect,test} from '@playwright/test'

test('navegación, persistencia del tema y controles accesibles',async({page})=>{
  await page.goto('./')
  await expect(page.getByRole('heading',{name:'Panel general'})).toBeVisible()
  const toggle=page.getByRole('button',{name:'Abrir menú'})
  if(await toggle.isVisible())await toggle.click()
  await page.getByRole('button',{name:'Oscuro'}).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.getByRole('link',{name:'Ver todos'}).click()
  await page.getByRole('button',{name:'Bienestar',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Respiración guiada'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Eje HHA'})).toHaveCount(0)
  if(await toggle.isVisible())await toggle.click()
  await page.getByRole('navigation').getByRole('link',{name:'Academia'}).click()
  await expect(page.locator('main h1')).toContainText('Academia')
})

test('carga directa de todos los módulos sin desbordar la pantalla',async({page})=>{
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const id of ['cerebro','autonomo','hha','simulador','cuerpo','respiracion','sueno','herramientas','diario','academia','evaluaciones','casos','biblioteca','guia']){
    await page.goto('./#/'+id)
    await expect(page.locator('main h1')).toBeVisible()
    await expect(page.locator('main h1')).not.toHaveText('Página desconocida')
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth),{message:id}).toBeLessThanOrEqual(1)
  }
  expect(errors).toEqual([])
})
