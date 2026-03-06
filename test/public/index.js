import { Control } from './src/Control.js'

async function test() {
    const testControl = await Control.build('control.ejs', { text: 'test text', inserted: 'inserted text', count: 0 }, '#testControl')
    testControl.on('inc', async function () {
        testControl.data.count += 1
        await testControl.render()
    })
    testControl.on('dec', async function () {
        testControl.data.count -= 1
        await testControl.render()
    })
    const testTable = await Control.build(
        'table/table.ejs',
        { rows: [{ rowData: 'rowData1' }, { rowData: 'rowData2' }, { rowData: 'rowData3' }] },
        '#testTable'
    )
    console.log(testTable)
    testTable.on('rowClicked', function (event) {
        console.log(event.detail.closest('tr'))
    })
}

test()
