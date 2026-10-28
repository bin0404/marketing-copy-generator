import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs'
const b=await chromium.launch({headless:true}),p=await b.newPage({acceptDownloads:true});try{
 await p.goto('http://127.0.0.1:5179/#/fusion/library');await p.getByRole('button',{name:/查看详情：/}).first().click();await p.getByRole('tab',{name:'v2',exact:true}).click();await p.getByRole('button',{name:'导出',exact:true}).click();const row=p.locator('.p04-opt').filter({hasText:'打包 ZIP'});const [dl]=await Promise.all([p.waitForEvent('download'),row.getByRole('button',{name:'打包下载'}).click()]);fs.mkdirSync('evidence/gb4-downloads',{recursive:true});await dl.saveAs('evidence/gb4-downloads/v2.zip');console.log('PASS selected v2 ZIP downloaded')
}finally{await b.close()}
